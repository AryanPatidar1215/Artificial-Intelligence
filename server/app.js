const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const uploadRoute = require("./routes/uploadRoute");
const llmRoute = require("./routes/llmRoute");
const chatRoute = require("./routes/chatRoute");

// 🔥 NEW ROUTE (IMPORTANT)
const dataRoutes = require("./routes/dataRoutes");

const app = express();

// =========================
// MIDDLEWARE
// =========================
app.use(cors());
app.use(express.json());

// =========================
// ROUTES
// =========================
app.use("/chat", chatRoute);
app.use("/upload", uploadRoute);
app.use("/llm", llmRoute);

// 🔥 ADD THIS LINE (MongoDB save route)
app.use("/api/data", dataRoutes);

// =========================
// DATABASE CONNECTION
// =========================
mongoose.connect("mongodb://127.0.0.1:27017/analyst")
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => {
    console.error("❌ MongoDB connection failed:", err.message);
    console.warn("⚠️ Continuing without database persistence...");
  });

// =========================
// TEST ROUTE
// =========================
app.get("/", (req, res) => {
    res.send("Server running");
});

// =========================
// SERVER START
// =========================
app.listen(5000, () => {
    console.log("🚀 Server running on port 5000");
});