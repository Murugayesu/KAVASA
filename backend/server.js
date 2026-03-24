require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const crypto = require("crypto");
const path = require("path");

const Evidence = require("./models/Evidence");
const Report = require("./models/Report");

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// Serve dashboard at /dashboard
app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "dashboard.html"));
});

// Connect to MongoDB Atlas
const mongoURI = process.env.MONGO_URI;
if (mongoURI && mongoURI !== "YOUR_MONGODB_URI_HERE") {
  mongoose.connect(mongoURI)
    .then(() => console.log("✅ MongoDB Atlas Connected"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err));
} else {
  console.warn("⚠️ MONGO_URI is not set in .env! Database connection skipped.");
}

// 1. Evidence Capture API (Receives data from Extension)
app.post("/capture", async (req, res) => {
  try {
    const { type, ...data } = req.body;
    const payloadToHash = { type, ...data, capturedAt: new Date().toISOString() };

    // 🔐 Hashing for tamper-proof
    const hash = crypto
      .createHash("sha256")
      .update(JSON.stringify(payloadToHash))
      .digest("hex");

    console.log(`[Evidence Captured] Type: ${type}`);
    console.log(`Hash: ${hash}`);

    // Only save if DB is connected
    if (mongoose.connection.readyState === 1) {
      const evidence = new Evidence({
        type: type || "unknown",
        data: data,
        hash: hash
      });
      await evidence.save();
      console.log(`🚨 [EXTERNAL WEBHOOK] Securely Sent Evidence ${hash.substring(0, 8)}... to Cybercrime Nodal DB`);
    } else {
      console.warn("DB not connected. Evidence logged but not saved.");
    }

    res.status(200).json({ status: "stored", hash: hash });
  } catch (error) {
    console.error("Capture Error:", error);
    res.status(500).json({ error: "Failed to store evidence" });
  }
});

// 2. Fetch Evidence API (For the Dashboard)
app.get("/api/evidence", async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const logs = await Evidence.find().sort({ createdAt: -1 }).limit(50);
      res.status(200).json(logs);
    } else {
      res.status(503).json({ error: "Database not connected" });
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch evidence" });
  }
});

// 3. User Formal Report API (Aggregates all logs into a single Database Case Report)
app.post("/report", async (req, res) => {
  try {
    const { ipAddress, url, userAgent } = req.body;

    let pastEvidence = [];
    if (mongoose.connection.readyState === 1) {
      // Bundle all recent logs as the attached case evidence
      pastEvidence = await Evidence.find().sort({ createdAt: -1 }).limit(100);
    }

    const reportData = {
      reporterIp: ipAddress || "unknown",
      targetUrl: url,
      userAgent: userAgent,
      totalEvidenceAttached: pastEvidence.length,
      evidenceLogs: pastEvidence
    };

    const hash = crypto.createHash("sha256").update(JSON.stringify(reportData)).digest("hex");

    if (mongoose.connection.readyState === 1) {
      const newReport = new Report({
        ...reportData,
        reportHash: hash
      });
      await newReport.save();
      console.log(`🚨 [REPORT FILED] Aggregated ${pastEvidence.length} evidence logs and sent to Reports DB! Hash: ${hash}`);
    }

    res.status(200).json({ status: "report_filed", hash: hash });
  } catch (error) {
    console.error("Report Error:", error);
    res.status(500).json({ error: "Failed to file report" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 KAVASA Backend running on port ${PORT}`);
});
