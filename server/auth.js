const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const userSchema = new mongoose.Schema({
  name: {type:String, required:true, trim:true, maxlength:100},
  email: {type:String, required:true, unique:true, trim:true, lowercase:true, maxlength:254, match:emailPattern},
  passwordHash: {type:String, required:true, select:false},
  role: {type:String, enum:["user","admin"], default:"user", required:true}
}, {timestamps:true, collection:"users", versionKey:false});

function createUserModel(connection) {
  return connection.models.User || connection.model("User", userSchema);
}
function publicUser(user) {
  return {id:user._id.toString(),name:user.name,email:user.email,role:user.role};
}
function validateRegistration(body) {
  const errors = {};
  if (!body || typeof body !== "object" || Array.isArray(body)) return {errors:{body:"Send a JSON object."}};
  const {name,email,password,role} = body;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) errors.name = "Enter a name of 1-100 characters.";
  if (typeof email !== "string" || email.length > 254 || !emailPattern.test(email.trim())) errors.email = "Enter a valid email.";
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password,"utf8") > 72) errors.password = "Use at least 8 characters and at most 72 UTF-8 bytes.";
  if (role !== undefined && role !== "user") errors.role = "Only User registration is allowed.";
  return {errors, data:Object.keys(errors).length ? undefined : {name:name.trim(),email:email.trim().toLowerCase(),password,role:"user"}};
}
function tokenFor(user, secret) {
  return jwt.sign({role:user.role},secret,{subject:user._id.toString(),expiresIn:"1h",issuer:"fitgym-assignment4",audience:"fitgym"});
}
function verifyToken(token, secret) {
  return jwt.verify(token,secret,{algorithms:["HS256"],issuer:"fitgym-assignment4",audience:"fitgym"});
}
function asyncRoute(fn) {
  return (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
}
function makeAuth(User, secret) {
  const authenticate = asyncRoute(async (req,res,next) => {
    const header = req.get("Authorization") || "";
    const match = header.match(/^Bearer ([^\s]+)$/i);
    if (!match) return res.status(401).json({error:"Bearer token required"});
    let claims;
    try { claims = verifyToken(match[1],secret); }
    catch { return res.status(401).json({error:"Invalid or expired token"}); }
    if (!mongoose.isObjectIdOrHexString(claims.sub)) return res.status(401).json({error:"Invalid token"});
    const user = await User.findById(claims.sub);
    if (!user) return res.status(401).json({error:"User no longer exists"});
    req.user = user;
    next();
  });
  const adminOnly = (req,res,next) => {
    if (req.user.role !== "admin") return res.status(403).json({error:"Admin access required"});
    next();
  };
  const limiter = rateLimit({windowMs:15*60*1000,limit:40,standardHeaders:"draft-7",legacyHeaders:false,
    message:{error:"Too many authentication attempts. Try again later."}});
  return {authenticate,adminOnly,limiter};
}
function installAuth(app, User, secret) {
  const {authenticate,adminOnly,limiter} = makeAuth(User, secret);
  app.post("/api/auth/register",limiter,asyncRoute(async (req,res) => {
    const {data,errors} = validateRegistration(req.body);
    if (Object.keys(errors).length) return res.status(400).json({error:"Validation failed",details:errors});
    if (await User.exists({email:data.email})) return res.status(409).json({error:"Email already registered"});
    const passwordHash = await bcrypt.hash(data.password,12);
    const user = await User.create({name:data.name,email:data.email,passwordHash,role:"user"});
    res.status(201).json({message:"Registration successful",user:publicUser(user)});
  }));
  // Constant-work fallback hash prevents a quick check from revealing nonexistent email addresses.
  const dummyHash = bcrypt.hashSync("not-a-real-account-password",12);
  app.post("/api/auth/login",limiter,asyncRoute(async (req,res) => {
    const {email,password} = req.body || {};
    if (typeof email !== "string" || email.length > 254 || !emailPattern.test(email.trim()) ||
        typeof password !== "string" || !password || Buffer.byteLength(password,"utf8") > 72)
      return res.status(400).json({error:"Valid email and password required"});
    const user = await User.findOne({email:email.trim().toLowerCase()}).select("+passwordHash");
    const valid = await bcrypt.compare(password,user ? user.passwordHash : dummyHash);
    if (!user || !valid) return res.status(401).json({error:"Invalid email or password"});
    res.set("Cache-Control","no-store").json({token:tokenFor(user,secret),user:publicUser(user)});
  }));
  app.get("/api/auth/me",authenticate,(req,res) => res.set("Cache-Control","no-store").json({user:publicUser(req.user)}));
  app.get("/api/user/dashboard",authenticate,(req,res) => res.set("Cache-Control","no-store").json({message:"Welcome to Fit Gym",user:publicUser(req.user)}));
  return {authenticate,adminOnly};
}
module.exports = {createUserModel,validateRegistration,publicUser,tokenFor,verifyToken,installAuth};
