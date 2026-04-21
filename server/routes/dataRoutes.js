const express = require("express");
const router = express.Router();

const { saveAnalysis } = require("../controllers/dataController");

router.post("/save", saveAnalysis);

module.exports = router;