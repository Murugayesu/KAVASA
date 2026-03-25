require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Complaint = require('./models/Complaint');
const Evidence = require('./models/Evidence');
const ActivityLog = require('./models/ActivityLog');
const Report = require('./models/Report');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB Atlas
const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/dharma"; // Replace or use .env
mongoose.connect(mongoURI)
  .then(() => console.log("✅ Dharma DB Connected"))
  .catch(err => console.error("❌ DB Connection Error:", err));

// Utility to generate Case ID
function generateCaseId() {
  return "EV" + Math.floor(1000 + Math.random() * 9000); // e.g., EV1234
}

// 0. Fetch KAVASA Reports
app.get('/api/kavasa-reports', async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 }).limit(10);
    res.json(reports);
  } catch(err) {
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

// 1. Report Case Form Endpoint
app.post('/api/report-case', async (req, res) => {
  try {
    const { userId, targetUrl, reporterIp, evidenceHashes } = req.body;
    
    const case_id = generateCaseId();
    
    // Create Complaint matching user schema request exactly
    const newComplaint = new Complaint({
      case_id,
      user_id: userId || "U001",
      target_url: targetUrl,
      reporter_ip: reporterIp,
      assigned_officer: "OFF123" // Pending assignment but assigning default based on example
    });
    await newComplaint.save();

    // Link Evidence
    if (evidenceHashes && evidenceHashes.length > 0) {
      for (const hash of evidenceHashes) {
        await new Evidence({
          case_id,
          evidence_hash: hash
        }).save();
      }
    }

    // Activity Log
    await new ActivityLog({
      case_id,
      action: "Status changed to REPORTED",
      performed_by: "SYSTEM"
    }).save();

    res.status(201).json({ status: "success", case_id, message: "Case Created" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// 2. Client Case Tracking
app.get('/api/case/:id', async (req, res) => {
  try {
    const case_id = req.params.id;
    const complaint = await Complaint.findOne({ case_id });
    if (!complaint) return res.status(404).json({ error: "Case not found" });

    const evidence = await Evidence.find({ case_id });
    const logs = await ActivityLog.find({ case_id }).sort({ timestamp: 1 });

    res.json({
      complaint,
      evidence,
      logs
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// 3. Investigator Dashboard - Get All Cases
app.get('/api/cases', async (req, res) => {
  try {
    const cases = await Complaint.find().sort({ created_at: -1 });
    res.json(cases);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// 4. Investigator - Update Status
app.put('/api/update-status', async (req, res) => {
  try {
    const { case_id, status, officer_id } = req.body;
    const complaint = await Complaint.findOneAndUpdate(
      { case_id }, 
      { status, assigned_officer: officer_id }, 
      { new: true }
    );
    
    if (!complaint) return res.status(404).json({ error: "Case not found" });

    await new ActivityLog({
      case_id,
      action: `Status changed to ${status}`,
      performed_by: officer_id || "OFF123"
    }).save();

    res.json({ status: "success", complaint });
  } catch (err) {
    res.status(500).json({ error: "Update failed" });
  }
});

const PORT = 5003;
app.listen(PORT, () => console.log(`🚀 DHARMA Backend running on port ${PORT}`));
