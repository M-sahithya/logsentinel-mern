const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    ip: { type: String, required: true },
    attackType: {
      type: String,
      required: true,
      enum: [
        "Brute-Force",
        "Credential Stuffing",
        "Privileged Account Targeting"
      ]
    },
    severity: {
      type: String,
      required: true,
      enum: ["Medium", "High"]
    },
    count: { type: Number, required: true, min: 1 },
    details: { type: String, required: true, maxlength: 500 }
  },
  { _id: false }
);

const logReportSchema = new mongoose.Schema(
  {
    sourceName: { type: String, required: true, trim: true, maxlength: 200 },
    totalLines: { type: Number, required: true, min: 0 },
    failedAttempts: { type: Number, required: true, min: 0 },
    uniqueSuspiciousIPs: { type: [String], default: [] },
    alerts: { type: [alertSchema], default: [] },
    riskLevel: {
      type: String,
      required: true,
      enum: ["Low", "Medium", "High", "Critical"]
    },
    createdAt: { type: Date, default: Date.now }
  },
  { versionKey: false }
);

logReportSchema.index({ createdAt: -1 });

module.exports =
  mongoose.models.LogReport ||
  mongoose.model("LogReport", logReportSchema);
