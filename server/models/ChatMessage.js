const mongoose = require("mongoose");

const chatMessageSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    index: true
  },
  datasetId: {
    type: String,
    default: null
  },
  role: {
    type: String,
    enum: ["user", "bot"],
    required: true
  },
  text: {
    type: String,
    required: true
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: null
  },
  queryType: {
    type: String,
    enum: ["statistics", "prediction", "comparison", "general"],
    default: "general"
  },
  metadata: {
    type: Object,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// ✅ Clean middleware
chatMessageSchema.pre("save", function () {
  this.updatedAt = new Date();
});

module.exports = mongoose.model("ChatMessage", chatMessageSchema);