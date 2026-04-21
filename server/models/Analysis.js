const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema({
  datasetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Dataset",
    required: true
  },
  problemType: {
    type: String,
    required: true
  },
  bestModel: {
    type: String,
    required: true
  },
  results: {
    type: Object,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Analysis", analysisSchema);