const express = require("express");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");

const router = express.Router();

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    console.log("[UPLOAD] Received file:", req.file.filename);
    const formData = new FormData();
    formData.append("file", fs.createReadStream(req.file.path));

    console.log("[UPLOAD] Forwarding to ML service...");
    const response = await axios.post(
      "http://127.0.0.1:8000/analyze",
      formData,
      { headers: formData.getHeaders(), timeout: 180000 }
    );

    console.log("[UPLOAD] ML response:", response.data);
    
    // Clean up uploaded file after successful processing
    fs.unlink(req.file.path, (err) => {
      if (err) console.warn("[UPLOAD] Could not delete temp file:", err.message);
    });
    
    res.json(response.data);

  } catch (error) {
    console.error("[UPLOAD] Error:", error.message);
    
    // Clean up uploaded file on error
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.warn("[UPLOAD] Could not delete temp file:", err.message);
      });
    }
    
    if (error.code === "ECONNREFUSED") {
      res.status(503).json({ error: "❌ ML Service not available. Make sure Python ML service is running on port 8000" });
    } else if (error.response?.data) {
      res.status(error.response.status || 500).json({ error: error.response.data.error || error.response.data.message || "ML processing failed" });
    } else if (error.message) {
      res.status(500).json({ error: `Processing error: ${error.message}` });
    } else {
      res.status(500).json({ error: "Upload processing failed" });
    }
  }
});

module.exports = router;