require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const { validate } = require("./validation");
const { parseQuery } = require("./query");
const { createModels } = require("./models");

const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const invalid = (res, details) => res.status(400).json({ error: "Validation failed", details });
const missing = res => res.status(404).json({ error: "Record not found" });

function createApp(connection) {
  const models = createModels(connection);
  const app = express();
  app.set("query parser", "simple");
  app.use(express.json({ limit: "32kb" }));

  app.get("/", (req, res) => {
    const connected = connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
      status: connected ? "Fit Gym API running" : "Database unavailable",
      assignment: 3, storage: "MongoDB", connected
    });
  });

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
    router.delete("/:id", asyncRoute(async (req, res) => {
      const record = await Model.findByIdAndDelete(req.params.id);
      if (!record) return missing(res);
      res.json({ message: "Record deleted", id: record.id });
    }));
    return router;
  }
  app.use("/api/members", createCrudRouter("members", models.members));
  app.use("/api/enquiries", createCrudRouter("enquiries", models.enquiries));
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body is too large" });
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
  const dbName = process.env.DB_NAME || "fitgym_assignment3";
  const connection = await mongoose.createConnection(uri, {
    dbName, serverSelectionTimeoutMS: 10000
  }).asPromise();
  const port = Number(process.env.PORT || 5000);
  const app = createApp(connection);
  app.listen(port, "127.0.0.1", () => {
    console.log("MongoDB connected: " + dbName);
    console.log("Fit Gym Assignment 3 API running at http://127.0.0.1:" + port);
  }).on("error", async err => {
    console.error("Server could not listen:", err.code || err.name);
    await connection.close();
    process.exitCode = 1;
  });
}
if (require.main === module) {
  start().catch(err => {
    console.error("Startup failed. Check server/.env, Atlas database credentials, IP access and connection URI.");
    console.error("Error type:", err.name);
    process.exitCode = 1;
  });
}
module.exports = { createApp };
