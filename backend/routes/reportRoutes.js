const express = require("express");
const {
  createReport,
  deleteReport,
  getReport,
  listReports
} = require("../controllers/reportController");

const router = express.Router();

router.post("/", createReport);
router.get("/", listReports);
router.get("/:id", getReport);
router.delete("/:id", deleteReport);

module.exports = router;
