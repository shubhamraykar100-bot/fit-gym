require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "*" }));
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err.message));

const Member = mongoose.model(
  "Member",
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      phone: { type: String, trim: true },
      plan: { type: String, default: "basic", trim: true },
    },
    { timestamps: true }
  )
);

const Enquiry = mongoose.model(
  "Enquiry",
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      message: { type: String, required: true, trim: true },
    },
    { timestamps: true }
  )
);

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v || "");

const adminOnly = (req, res, next) => {
  if (!process.env.ADMIN_KEY || req.header("x-admin-key") !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

app.get("/", (req, res) => res.json({ status: "Fit Gym API running" }));

app.post("/api/members", async (req, res) => {
  try {
    const { name, email, phone, plan } = req.body;
    if (!name || !isEmail(email)) {
      return res.status(400).json({ error: "Valid name and email are required" });
    }
    const member = await Member.create({ name, email, phone, plan });
    res.status(201).json({ message: "Joined successfully", id: member._id });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/enquiries", async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !isEmail(email) || !message) {
      return res.status(400).json({ error: "Name, valid email and message are required" });
    }
    await Enquiry.create({ name, email, message });
    res.status(201).json({ message: "Enquiry received" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/members", adminOnly, async (req, res) => {
  res.json(await Member.find().sort({ createdAt: -1 }));
});

app.get("/api/enquiries", adminOnly, async (req, res) => {
  res.json(await Enquiry.find().sort({ createdAt: -1 }));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));