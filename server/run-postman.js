// Run the exact importable Postman collection using Newman's CLI engine.
// A fresh test server uses an automatically assigned local port.
const newman = require("newman");
const path = require("node:path");
const { createApp } = require("./server");

const server = createApp().listen(0, "127.0.0.1", () => {
  newman.run({
    collection: path.join(__dirname, "../postman/Fit_Gym_Assignment_2.postman_collection.json"),
    envVar: [{ key: "baseUrl", value: "http://127.0.0.1:" + server.address().port }],
    reporters: "cli"
  }, (err, summary) => {
    server.close();
    if (err || summary.run.failures.length) {
      if (err) console.error(err);
      process.exitCode = 1;
    }
  });
});
