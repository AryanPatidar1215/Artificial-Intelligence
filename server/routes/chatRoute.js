const express = require("express");
const axios = require("axios");
const ChatMessage = require("../models/ChatMessage");

const router = express.Router();

// Helper function: Classify query type
function classifyQuery(query) {
  const lower = query.toLowerCase();
  if (lower.includes("predict") || lower.includes("forecast")) {
    return "prediction";
  }
  if (lower.includes("compare") || lower.includes("vs") || lower.includes("between")) {
    return "comparison";
  }
  if (
    lower.includes("average") ||
    lower.includes("max") ||
    lower.includes("min") ||
    lower.includes("sum") ||
    lower.includes("count")
  ) {
    return "statistics";
  }
  return "general";
}

// Helper function: Estimate query confidence
function estimateConfidence(query, response) {
  const lower = query.toLowerCase();
  const responseLower = response.toLowerCase();

  // Check if query was understood
  if (responseLower.includes("not understood") || responseLower.includes("error")) {
    return 0.3;
  }

  // Check if response has numeric data
  if (/\d+\.?\d*/.test(response)) {
    return 0.9;
  }

  // Check if response is generic
  if (
    responseLower.includes("dataset") &&
    responseLower.includes("columns")
  ) {
    return 0.7;
  }

  return 0.6;
}

// Retry logic
async function callMLServiceWithRetry(query, maxRetries = 3, timeout = 30000) {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/chat",
        { query },
        { timeout }
      );
      return response.data;
    } catch (error) {
      lastError = error;

      if (error.code === "ECONNREFUSED") {
        if (attempt < maxRetries) {
          console.log(`[CHAT] ML Service unavailable, retrying... (${attempt}/${maxRetries})`);
          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
      } else {
        // Don't retry on other errors
        throw error;
      }
    }
  }

  throw lastError;
}

// POST: Send message and save to DB
router.post("/", async (req, res) => {
  try {
    const { query, sessionId, datasetId } = req.body;

    // Validation
    if (!query || typeof query !== "string") {
      return res.status(400).json({ error: "Invalid query format" });
    }

    const trimmedQuery = query.trim();
    if (trimmedQuery.length === 0) {
      return res.status(400).json({ error: "Query cannot be empty" });
    }

    if (trimmedQuery.length > 1000) {
      return res.status(400).json({ error: "Query too long (max 1000 chars)" });
    }

    // Generate or use provided sessionId
    const session = sessionId || `session_${Date.now()}`;

    // Save user message to DB
    const userMessage = new ChatMessage({
      sessionId: session,
      datasetId: datasetId || null,
      role: "user",
      text: trimmedQuery,
      queryType: classifyQuery(trimmedQuery)
    });

    await userMessage.save().catch(err => {
      console.error("[CHAT] Error saving user message:", err);
      throw err;
    });

    // Call ML Service with retry
    let mlResponse;
    try {
      mlResponse = await callMLServiceWithRetry(trimmedQuery);
    } catch (error) {
      console.error("[CHAT] ML Service error:", error.message);
      
      // Check if it's a connection error
      if (error.code === "ECONNREFUSED") {
        return res.status(503).json({
          error: "ML Service is not running. Please ensure the ML service is running on port 8000.",
          retry: true
        });
      }
      
      // Other errors
      return res.status(503).json({
        error: error.message || "ML Service unavailable",
        retry: true
      });
    }

    // Validate ML response
    if (!mlResponse || !mlResponse.response) {
      return res.status(500).json({ error: "Invalid response from ML service" });
    }

    const botResponse = mlResponse.response;
    const confidence = estimateConfidence(trimmedQuery, botResponse);

    // Save bot message to DB
    const botMessage = new ChatMessage({
      sessionId: session,
      datasetId: datasetId || null,
      role: "bot",
      text: botResponse,
      confidence,
      queryType: classifyQuery(trimmedQuery),
      metadata: {
        mlServiceVersion: "1.0"
      }
    });

    await botMessage.save().catch(err => {
      console.error("[CHAT] Error saving bot message:", err);
      throw err;
    });

    // Return both sessionId and response
    res.json({
      response: botResponse,
      sessionId: session,
      confidence,
      queryType: classifyQuery(trimmedQuery)
    });
  } catch (error) {
    console.error("[CHAT] Route error:", error.message);
    console.error("[CHAT] Error stack:", error.stack);
    res.status(500).json({
      error: error.message || "Chat processing failed"
    });
  }
});

// GET: Retrieve chat history
router.get("/history/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;

    const messages = await ChatMessage.find({ sessionId })
      .sort({ createdAt: 1 })
      .lean();

    res.json({ messages });
  } catch (error) {
    console.error("[CHAT] History retrieval error:", error.message);
    res.status(500).json({ error: "Failed to retrieve chat history" });
  }
});

// DELETE: Clear chat session
router.delete("/session/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;

    await ChatMessage.deleteMany({ sessionId });

    res.json({ message: "Chat session cleared" });
  } catch (error) {
    console.error("[CHAT] Session deletion error:", error.message);
    res.status(500).json({ error: "Failed to delete chat session" });
  }
});

module.exports = router;
