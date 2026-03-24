const mongoose = require("mongoose");

const ReportSchema = new mongoose.Schema({
    reporterIp: String,
    targetUrl: String,
    userAgent: String,
    totalEvidenceAttached: Number,
    evidenceLogs: Array, // Bundles all previously captured CCTV logs
    reportHash: String,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Report", ReportSchema);
