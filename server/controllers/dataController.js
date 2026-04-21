const Dataset = require("../models/Dataset");
const Analysis = require("../models/Analysis");

exports.saveAnalysis = async (req, res) => {
  try {
    const { dataset, analysis } = req.body;

    // ✅ Validation
    if (!dataset || !analysis) {
      return res.status(400).json({ error: "Invalid data" });
    }

    // ✅ Save Dataset
    const newDataset = new Dataset({
      name: dataset.name,
      rows: dataset.rows,
      columns: dataset.columns
    });

    await newDataset.save();

    // ✅ Save Analysis
    const newAnalysis = new Analysis({
      datasetId: newDataset._id,
      problemType: analysis.problemType,
      bestModel: analysis.bestModel,
      results: analysis.results
    });

    await newAnalysis.save();

    res.json({
      message: "✅ Saved successfully",
      dataset: newDataset,
      analysis: newAnalysis
    });

  } catch (err) {
    console.error("SAVE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};