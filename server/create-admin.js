require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const {randomBytes} = require("node:crypto");
const {createUserModel} = require("./auth");

async function main() {
  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes("YOUR_DB_USER")) throw Error("Configure .env first.");
  // Do not create administrators in the original gym database.
  const dbName = process.env.DB_NAME || "fitgym_assignment4";
  if (dbName !== "fitgym_assignment4") throw Error("Set DB_NAME=fitgym_assignment4 first.");
  const email = (process.argv[2] || "admin@fitgym.example").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254) throw Error("Provide a valid email.");
  const conn = await mongoose.createConnection(process.env.MONGO_URI,{dbName,serverSelectionTimeoutMS:10000}).asPromise();
  try {
    const User = createUserModel(conn);
    await User.init();
    if (await User.exists({email})) throw Error("That email already exists. Use a different admin email.");
    const password = randomBytes(18).toString("base64url");
    const passwordHash = await bcrypt.hash(password,12);
    await User.create({name:"Fit Gym Admin",email,passwordHash,role:"admin"});
    console.log("Admin created. Save these credentials privately; do not screenshot them.");
    console.log("Admin email: " + email);
    console.log("One-time displayed password: " + password);
  } finally { await conn.close(); }
}
main().catch(e=>{console.error("Admin creation failed:",e.message.includes("That email")||e.message.includes("Configure")||e.message.includes("DB_NAME")||e.message.includes("Provide")?e.message:e.name);process.exitCode=1;});
