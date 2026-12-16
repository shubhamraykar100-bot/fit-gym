const newman = require("newman");
const path = require("node:path");
if (!process.env.POSTMAN_ADMIN_PASSWORD) {
  console.error("Set POSTMAN_ADMIN_PASSWORD privately for this terminal, or use the Postman GUI with local variables.");
  process.exit(1);
}
newman.run({
  collection:path.join(__dirname,"../postman/Fit_Gym_Assignment_4.postman_collection.json"),
  envVar:[{key:"adminEmail",value:process.env.POSTMAN_ADMIN_EMAIL || "admin@fitgym.example"},{key:"adminPassword",value:process.env.POSTMAN_ADMIN_PASSWORD}],
  reporters:"cli"
}, (err, summary)=>{if(err||summary.run.failures.length)process.exitCode=1;});
