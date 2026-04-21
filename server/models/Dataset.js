const mongoose = require("mongoose");

const datasetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  rows: {
    type: Number,
    required: true
  },
  columns: {
    type: [String],
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Dataset", datasetSchema);