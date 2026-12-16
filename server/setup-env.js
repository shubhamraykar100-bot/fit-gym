const fs=require("node:fs");
const path=require("node:path");
const {randomBytes}=require("node:crypto");
const dotenv=require("dotenv");
const target=path.join(__dirname,".env");
if(fs.existsSync(target)){
  console.log("Existing .env preserved. Ensure DB_NAME=fitgym_assignment5 and a private JWT_SECRET.");process.exit(0);
}
const prev=process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname,"../../Fit_Gym_Assignment_4/server/.env");
if(!fs.existsSync(prev)){console.error("Assignment 4 .env not found. Use npm run setup -- \"path to Assignment 4 server/.env\" or configure .env.example privately.");process.exit(1);}
const {MONGO_URI}=dotenv.parse(fs.readFileSync(prev));
if(!MONGO_URI||/YOUR_|PASTE_|<db_/i.test(MONGO_URI)){console.error("Previous file has no working MongoDB URI.");process.exit(1);}
fs.writeFileSync(target,"MONGO_URI="+JSON.stringify(MONGO_URI)+"\nDB_NAME=fitgym_assignment5\nPORT=5000\nJWT_SECRET="+randomBytes(48).toString("hex")+"\n",{flag:"wx"});
console.log("Assignment 5 .env created privately. Database: fitgym_assignment5. New JWT secret generated.");
