const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reporterIp: String,
  targetUrl: String,
  totalEvidenceAttached: Number,
  reportHash: String,
  createdAt: { type: Date, default: Date.now }
});

// Use the existing 'reports' collection from KAVASA
module.exports = mongoose.model('Report', reportSchema, 'reports');
