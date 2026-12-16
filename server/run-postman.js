const newman = require("newman");
const path = require("node:path");
newman.run({
  collection: path.join(__dirname, "../postman/Fit_Gym_Assignment_3.postman_collection.json"),
  reporters: "cli"
}, (err, summary) => {
  if (err || summary.run.failures.length) process.exitCode = 1;
});
