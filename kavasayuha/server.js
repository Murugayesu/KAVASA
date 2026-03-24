require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, "public")));

// Re-use the exact same Report Schema
const ReportSchema = new mongoose.Schema({
    reporterIp: String,
    targetUrl: String,
    userAgent: String,
    totalEvidenceAttached: Number,
    evidenceLogs: Array,
    reportHash: String,
    createdAt: { type: Date, default: Date.now }
});
const Report = mongoose.model("Report", ReportSchema);

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI || "YOUR_MONGODB_URI")
    .then(() => console.log("✅ Kavasa Yuha connected to DB"))
    .catch(err => console.error("❌ DB Error:", err));

// 1. Fetch Reports
app.get("/api/reports", async (req, res) => {
    try {
        const reports = await Report.find().sort({ createdAt: -1 });
        res.json(reports);
    } catch (e) {
        res.status(500).json({ error: "Failed to load reports" });
    }
});

// 2. AI Evaluator (Bridge to Local Ollama)
app.post("/api/analyze", async (req, res) => {
    const { reportId, model = "llama3" } = req.body;
    try {
        const report = await Report.findById(reportId);
        if (!report) return res.status(404).json({error: "Report not found"});

        // Prevent overloading context window if massive, strip out redundant hashes if needed
        // But for hackathon, we send the raw JSON directly as it proves the point beautifully.
        const systemPrompt = `You are KAVASA YUHA, an elite Forensic AI. Your audience is NON-TECHNICAL common people and hackathon judges. 
You are analyzing a Digital Evidence Case File captured by the KAVASA EDR System.

STRICT INSTRUCTIONS:
1. DO NOT output or explain technical jargon like 'userAgent', 'JSON', 'telemetry', 'HTTP', or 'metadata'. 
2. Tell a simple, easy-to-understand dramatic story of exactly what happened to the victim based on the logs.
3. Analyze the timeline to explain HOW the compromise started (e.g. "The user was browsing a normal site, but then clicked a deceptive phishing link.").
4. Explain exactly WHY the activity is classified as suspicious (e.g. "The system detected an unauthorized program called 'crack.exe' launching, which is commonly used by hackers to deploy ransomware.").
5. Explain WHAT ACTUALLY HAPPENED and WHAT WENT WRONG in the system in plain english.

Format your output in visually striking Markdown with emojis. Keep it extremely dramatic, simple, and meant for a general audience:
### 🚨 Threat Severity: [LOW / MED / HIGH / CRITICAL]
### 👁️ The Overall Story (What Actually Happened)
### ☢️ Why This Activity is Suspicious
### 💥 What Went Wrong (The Root Cause)`;

        const prompt = `Perform a deep forensic narrative analysis on this raw JSON evidence payload:\n\n${JSON.stringify(report, null, 2)}`;

        const ollamaRes = await fetch("http://127.0.0.1:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: model,
                system: systemPrompt,
                prompt: prompt,
                stream: false
            })
        });

        if (!ollamaRes.ok) {
            return res.status(500).json({ error: "Ollama rejected the request. Please check if the model is downloaded." });
        }

        const ollamaData = await ollamaRes.json();
        res.json({ analysis: ollamaData.response });

    } catch(e) {
        console.error("AI Evaluation Error:", e);
        res.status(500).json({ error: "AI Evaluation Failed. Is Ollama running on 127.0.0.1:11434?" });
    }
});

const PORT = 5001;
app.listen(PORT, () => {
    console.log(`🧠 Kavasa Yuha AI Evaluator running on http://localhost:${PORT}`);
});
