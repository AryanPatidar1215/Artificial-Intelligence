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

const forwardFile = async (url, filePath) => {
  const formData = new FormData();
  formData.append("file", fs.createReadStream(filePath));

  const response = await axios.post(url, formData, {
    headers: formData.getHeaders()
  });

  return response.data;
};

router.post("/summarize", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }
    const result = await forwardFile("http://127.0.0.1:8000/summary", req.file.path);
    fs.unlink(req.file.path, (err) => {
      if (err) console.warn("Could not delete temp file");
    });
    res.json(result);
  } catch (error) {
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.warn("Could not delete temp file");
      });
    }
    console.error("[LLM SUMMARIZE] Error:", error?.response?.data || error.message || error);
    if (error.code === "ECONNREFUSED") {
      res.status(503).json({ error: "ML Service not available" });
    } else {
      res.status(500).json({ error: error.message || "Summarize failed" });
    }
  }
});

router.post("/sentiment", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }
    const result = await forwardFile("http://127.0.0.1:8000/sentiment", req.file.path);
    fs.unlink(req.file.path, (err) => {
      if (err) console.warn("Could not delete temp file");
    });
    res.json(result);
  } catch (error) {
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.warn("Could not delete temp file");
      });
    }
    console.error("[LLM SENTIMENT] Error:", error?.response?.data || error.message || error);
    if (error.code === "ECONNREFUSED") {
      res.status(503).json({ error: "ML Service not available" });
    } else {
      res.status(500).json({ error: error.message || "Sentiment failed" });
    }
  }
});

module.exports = router;
