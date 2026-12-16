require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const { validate } = require("./validation");
const { parseQuery } = require("./query");
const { createModels } = require("./models");
const { validateLifecycle, canTransition, memberStatuses, enquiryStatuses } = require("./lifecycle");
const { createUserModel, installAuth } = require("./auth");
const path = require("node:path");
const {configuredOrigins,corsFor}=require("./deployment");

const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const invalid = (res, details) => res.status(400).json({ error: "Validation failed", details });
const missing = res => res.status(404).json({ error: "Record not found" });

function createApp(connection, secret) {
  if (!secret || secret.length < 32 || secret.includes("REPLACE_WITH")) throw Error("Configure a strong JWT_SECRET.");
  const User = createUserModel(connection);
  const models = createModels(connection);
  const app = express();
  app.set("query parser", "simple");
  if(process.env.RENDER==="true") app.set("trust proxy",1);
  app.use("/api",corsFor(configuredOrigins(process.env.FRONTEND_URL||"")));
  app.use(express.json({ limit: "32kb" }));

  app.disable("x-powered-by");
  app.use((req,res,next)=>{res.set("X-Content-Type-Options","nosniff");res.set("X-Frame-Options","DENY");res.set("Referrer-Policy","no-referrer");res.set("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");next();});
  app.use(express.static(path.join(__dirname,"public")));
  app.get("/api/health", (req, res) => {
    const connected = connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
      status: connected ? "Fit Gym API running" : "Database unavailable",
      assignment: 7, storage: "MongoDB", connected
    });
  });

  const {authenticate,adminOnly} = installAuth(app, User, secret);
  app.get("/api/admin/dashboard", authenticate, adminOnly, asyncRoute(async (req,res)=>{
    const [users,members,enquiries,memberGroups,enquiryGroups,plans] = await Promise.all([
      User.countDocuments(),models.members.countDocuments(),models.enquiries.countDocuments(),
      models.members.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      models.enquiries.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      models.members.aggregate([{ $group: { _id: "$plan", count: { $sum: 1 } } }])
    ]);
    const tally = (keys, rows) => Object.fromEntries(keys.map(key => [key, rows.find(row => row._id === key)?.count || 0]));
    res.set("Cache-Control","no-store").json({message:"Admin dashboard",counts:{users,members,enquiries},
      analytics:{membersByStatus:tally(memberStatuses,memberGroups),enquiriesByStatus:tally(enquiryStatuses,enquiryGroups),membersByPlan:tally(["basic","standard","premium"],plans)}});
  }));

  // Members may submit forms for their own account and read only their own records.
  for (const [route,resource] of [["memberships","members"],["enquiries","enquiries"]]) {
    const Model = models[resource];
    app.get("/api/my/" + route, authenticate, asyncRoute(async (req,res)=>{
      res.set("Cache-Control","no-store").json(await Model.find({ownerId:req.user._id}).sort({createdAt:-1}));
    }));
    app.post("/api/my/" + route, authenticate, asyncRoute(async (req,res)=>{
      const body = req.body || {};
      if (["status","reply","statusChangedAt"].some(key => Object.prototype.hasOwnProperty.call(body,key))) {
        return invalid(res,{status:"Only administrators may manage status and replies."});
      }
      const {data,errors} = validate(resource,{...body,name:req.user.name,email:req.user.email});
      if(Object.keys(errors).length) return invalid(res,errors);
      const record = await Model.create({...data,ownerId:req.user._id});
      res.status(201).json(record);
    }));
  }

  function createCrudRouter(resource, Model) {
    const router = express.Router();
    // Aggregation is registered before the /:id route.
    if (resource === "members") {
      router.get("/stats", asyncRoute(async (req, res) => {
        const { filter, errors } = parseQuery(resource, req.query, true);
        if (Object.keys(errors).length) return invalid(res, errors);
        const groups = await Model.aggregate([
          { $match: filter },
          { $group: { _id: "$plan", count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
          { $project: { _id: 0, plan: "$_id", count: 1 } }
        ]);
        res.json({ totalMembers: groups.reduce((sum, group) => sum + group.count, 0), byPlan: groups });
      }));
    }
    router.param("id", (req, res, next, id) => {
      if (!mongoose.isObjectIdOrHexString(id)) return invalid(res, { id: "Use a valid MongoDB ObjectId." });
      next();
    });
    router.get("/", asyncRoute(async (req, res) => {
      const { filter, sort, errors } = parseQuery(resource, req.query);
      if (Object.keys(errors).length) return invalid(res, errors);
      const records = await Model.find(filter).sort(sort);
      res.json(records);
    }));
    router.get("/:id", asyncRoute(async (req, res) => {
      const record = await Model.findById(req.params.id);
      if (!record) return missing(res);
      res.json(record);
    }));
    router.post("/", asyncRoute(async (req, res) => {
      const { data, errors } = validate(resource, req.body);
      if (Object.keys(errors).length) return invalid(res, errors);
      const record = await Model.create(data);
      res.location("/api/" + resource + "/" + record.id).status(201).json(record);
    }));
    router.put("/:id", asyncRoute(async (req, res) => {
      const { data, errors } = validate(resource, req.body);
      if (Object.keys(errors).length) return invalid(res, errors);
      const record = await Model.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
      if (!record) return missing(res);
      res.json(record);
    }));
    // Separate operational status from profile edits. Access is admin-only.
    router.patch("/:id/status", asyncRoute(async (req,res) => {
      const {data,errors} = validateLifecycle(resource,req.body);
      if (Object.keys(errors).length) return invalid(res,errors);
      const current = await Model.findById(req.params.id);
      if (!current) return missing(res);
      if (!canTransition(resource,current.status,data.status)) return res.status(409).json({error:"That status change is not allowed."});
      const updated = await Model.findOneAndUpdate(
        {_id:current._id,status:current.status}, {$set:{...data,statusChangedAt:new Date()}},
        {new:true,runValidators:true}
      );
      if(!updated) return res.status(409).json({error:"Record changed. Refresh and try again."});
      res.json(updated);
    }));
    router.delete("/:id", asyncRoute(async (req, res) => {
      const record = await Model.findByIdAndDelete(req.params.id);
      if (!record) return missing(res);
      res.json({ message: "Record deleted", id: record.id });
    }));
    return router;
  }
  app.use("/api/members", authenticate, adminOnly, (req,res,next)=>{res.set("Cache-Control","no-store");next();}, createCrudRouter("members", models.members));
  app.use("/api/enquiries", authenticate, adminOnly, (req,res,next)=>{res.set("Cache-Control","no-store");next();}, createCrudRouter("enquiries", models.enquiries));
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body is too large" });
    if (err.code === 11000) return res.status(409).json({ error:"Email already registered" });
    if (err.name === "ValidationError" || err.name === "CastError")
      return res.status(400).json({ error: "Database validation failed" });
    if (err.name === "MongoServerSelectionError" || err.name === "MongoNetworkError")
      return res.status(503).json({ error: "Database unavailable" });
    console.error("Request failed:", err.name);
    res.status(500).json({ error: "Internal server error" });
  });
  return app;
}

async function start() {
  const uri = process.env.MONGO_URI;
  if (!uri || uri.includes("YOUR_DB_USER")) throw new Error("Missing MongoDB URI");
  const dbName = process.env.DB_NAME || "fitgym_assignment7";
  if (dbName !== "fitgym_assignment7") throw new Error("Set DB_NAME=fitgym_assignment7.");
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32 || secret.includes("REPLACE_WITH")) throw new Error("Set a strong JWT_SECRET in .env.");
  const connection = await mongoose.createConnection(uri, {
    dbName, serverSelectionTimeoutMS: 10000
  }).asPromise();
  const port = Number(process.env.PORT || 5000);
  const app = createApp(connection, secret);
  await Promise.all(Object.values(connection.models).map(model => model.init()));
  app.listen(port, process.env.HOST || "0.0.0.0", () => {
    console.log("MongoDB connected: " + dbName);
    console.log("Fit Gym Assignment 7 application listening on port " + port);
    console.log("Health check: /api/health");
  }).on("error", async err => {
    console.error("Server could not listen:", err.code || err.name);
    await connection.close();
    process.exitCode = 1;
  });
}
if (require.main === module) {
  start().catch(err => {
    console.error("Startup failed. Check server/.env, DB_NAME=fitgym_assignment7, JWT_SECRET, Atlas credentials and IP access.");
    console.error("Error type:", err.name, "Code:", err.code || "none");
    process.exitCode = 1;
  });
}
module.exports = { createApp };
