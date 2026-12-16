// Assignment 2: Node.js + Express REST CRUD API.
// Data is in memory for this assignment. MongoDB is introduced in Assignment 3.
const express = require("express");
const { randomUUID } = require("node:crypto");
const { validate } = require("./validation");

function createApp() {
  const app = express();
  app.use(express.json({ limit: "32kb" }));

  // A fresh application starts with empty arrays.
  const members = [];
  const enquiries = [];

  app.get("/", (req, res) => {
    res.json({ status: "Fit Gym API running", assignment: 2, storage: "in-memory" });
  });

  // The same five REST methods work for both Fit Gym resources.
  function createCrudRouter(resource, records) {
    const router = express.Router();
    const findIndex = (id) => records.findIndex((record) => record.id === id);
    const missing = (res) => res.status(404).json({ error: "Record not found" });

    // READ all
    router.get("/", (req, res) => res.status(200).json(records));

    // READ one
    router.get("/:id", (req, res) => {
      const index = findIndex(req.params.id);
      if (index === -1) return missing(res);
      res.status(200).json(records[index]);
    });

    // CREATE
    router.post("/", (req, res) => {
      const { data, errors } = validate(resource, req.body);
      if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed", details: errors });
      const now = new Date().toISOString();
      const record = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
      records.push(record);
      res.location("/api/" + resource + "/" + record.id).status(201).json(record);
    });

    // UPDATE — replace all editable fields, retain ID and creation time.
    router.put("/:id", (req, res) => {
      const index = findIndex(req.params.id);
      if (index === -1) return missing(res);
      const { data, errors } = validate(resource, req.body);
      if (Object.keys(errors).length) return res.status(400).json({ error: "Validation failed", details: errors });
      const old = records[index];
      records[index] = { id: old.id, ...data, createdAt: old.createdAt, updatedAt: new Date().toISOString() };
      res.status(200).json(records[index]);
    });

    // DELETE
    router.delete("/:id", (req, res) => {
      const index = findIndex(req.params.id);
      if (index === -1) return missing(res);
      const [removed] = records.splice(index, 1);
      res.status(200).json({ message: "Record deleted", id: removed.id });
    });

    return router;
  }

  app.use("/api/members", createCrudRouter("members", members));
  app.use("/api/enquiries", createCrudRouter("enquiries", enquiries));

  // Unknown endpoint.
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));

  // Central error handling, including malformed request JSON.
  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON body" });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "Request body is too large" });
    console.error(err.message);
    return res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

if (require.main === module) {
  const port = process.env.PORT || 5000;
  createApp().listen(port, "127.0.0.1", () => {
    console.log("Fit Gym Assignment 2 API running on http://127.0.0.1:" + port);
    console.log("Demo data resets whenever the server restarts.");
  });
}

module.exports = { createApp };
