const mongoose = require("mongoose");
const LogReport = require("../models/LogReport");
const { parseLogText } = require("../utils/logParser");

function requestError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function createReport(req, res, next) {
  try {
    const { sourceName, rawLogs } = req.body || {};
    if (typeof sourceName !== "string" || sourceName.trim().length === 0) {
      throw requestError(400, "sourceName must be a non-empty string");
    }
    if (sourceName.trim().length > 200) {
      throw requestError(400, "sourceName must be 200 characters or fewer");
    }
    if (typeof rawLogs !== "string" || rawLogs.trim().length === 0) {
      throw requestError(400, "rawLogs must be a non-empty string");
    }

    const report = await LogReport.create({
      sourceName: sourceName.trim(),
      ...parseLogText(rawLogs)
    });
    res.status(201).json({ report });
  } catch (error) {
    next(error);
  }
}

async function listReports(req, res, next) {
  try {
    const reports = await LogReport.find().sort({ createdAt: -1 });
    res.json({ reports });
  } catch (error) {
    next(error);
  }
}

async function getReport(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw requestError(400, "Report id is invalid");
    }

    const report = await LogReport.findById(req.params.id);
    if (!report) {
      throw requestError(404, "Report not found");
    }
    res.json({ report });
  } catch (error) {
    next(error);
  }
}

async function deleteReport(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw requestError(400, "Report id is invalid");
    }

    const result = await LogReport.deleteOne({ _id: req.params.id });
    if (result.deletedCount === 0) {
      throw requestError(404, "Report not found");
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

module.exports = { createReport, deleteReport, getReport, listReports };
