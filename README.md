# KAVASA - Real-Time Cyber Threat Detection and Complaint Tracking

KAVASA is an intelligent cyber safety platform that detects threats in real time, captures forensic evidence at the first moment of attack, and converts evidence into trackable cybercrime complaints.

Final pitch line:
"KAVASA transforms cybercrime handling by capturing evidence at the moment of attack and ensuring every complaint is securely tracked until resolution."

## 1. Problem Statement

Cybercrime victims often lose critical digital evidence because attacks happen instantly while reporting systems are slow and manual.

Key issues:
- Evidence is lost before reporting.
- Users do not know what to capture.
- No real-time detection pipeline.
- Complaints lack structured tracking.
- Investigation is delayed and inefficient.

## 2. Target Audience

Primary users:
- General internet users
- Students and professionals
- Small business owners

Secondary users:
- Cybercrime departments
- Law enforcement agencies
- Organizations handling sensitive data

## 3. Solution Overview

KAVASA combines three working layers:
- Browser monitoring via Chrome extension for suspicious links, phishing patterns, and risky downloads.
- OS-level monitoring via Python agent for suspicious process behavior.
- Backend evidence engine for tamper-resistant evidence storage, report generation, and case tracking.

This enables real-time detection plus complaint lifecycle visibility in one pipeline.

## 4. Key Features

1. Real-Time Threat Detection
- Detects suspicious visits and phishing-like navigation patterns.
- Detects risky file download attempts.
- Detects suspicious processes on the host system.

### KAVASA Extension
![KAVASA Extension](demo/KAVASA%20Extension.png)

2. Automated Evidence Capture
- Captures browser telemetry and visit metadata.
- Captures system metadata and process indicators.
- Generates SHA-256 hashes for each captured payload.


### Smart Log Dashboard
![Smart Log Dashboard](demo/Smart%20Log%20Dashboard.png)

3. OS and Browser Monitoring
- Browser extension service worker + content script monitoring.
- Python agent process scan loop every 5 seconds.

4. Secure Evidence Storage
- Evidence ingestion API with per-event hashing.
- MongoDB-backed evidence and report records.

### AI Report Analyzer
![AI Report Analyzer](demo/AI%20report%20analyser.png)

5. Complaint Tracking System
- Report API bundles recent evidence into a case record.
- Report hash generated for integrity validation.

### Cyber Case Management System
![Cyber Case Management System](demo/Cyber%20Case%20Management%20System.png)

6. Smart Notifications
- Native extension notifications for suspicious links and downloads.
- Live investigator dashboard view at /dashboard.

## 5. How It Works

Flow:
1. Threat is detected by browser extension or OS agent.
2. Evidence is captured automatically as structured payloads.
3. Backend hashes and stores evidence.
4. User submits complaint/report.
5. Case is created with linked evidence logs.
6. Investigator reviews status and activity.
7. User tracks progress using case/report outputs.

## 6. Competitive Edge

Existing systems are mostly manual, delayed, and evidence-weak.

KAVASA advantages:
- First-moment evidence capture
- Automatic linkage of evidence to complaint reports
- Unified threat detection plus tracking system
- Faster investigation pipeline
- Forensic-ready hashed evidence

## 7. Tech Stack

Frontend:
- React.js (extension UI and frontend apps)
- Vite
- Tailwind CSS

Backend:
- Node.js
- Express.js
- Mongoose

AI/Detection Layer:
- Python
- psutil
- monitoring scripts

Database:
- MongoDB Atlas / MongoDB-compatible setup

Security:
- SHA-256 hashing for evidence integrity
- Environment-based backend configuration

## 8. Future Scope

- AI-powered threat intelligence for predictive detection
- Government portal integration for direct filing workflows
- Mobile app for real-time alerts and case updates
- Behavioral anomaly analytics
- Shared anonymized global threat intelligence
- Blockchain-backed immutable evidence anchoring

## 9. Project Structure

- backend: Evidence ingestion APIs, report creation, and dashboard hosting
- extension: Browser extension for real-time browser-side detection
- os_agent: Lightweight host monitoring agent
- demo: Screenshots and presentation visuals

## 10. Run Locally

### A. Start Backend

1. Move to backend folder.
2. Install dependencies.
3. Create .env with MONGO_URI.
4. Run server.

```bash
cd backend
npm install
node server.js
```

Backend runs at http://localhost:5000
Dashboard: http://localhost:5000/dashboard

### B. Build and Load Extension

```bash
cd extension
npm install
npm run build
```

Then in Chrome:
1. Open chrome://extensions
2. Enable Developer mode
3. Click Load unpacked
4. Select extension/dist

### C. Run OS Agent

```bash
cd os_agent
pip install -r requirements.txt
python agent.py
```

## 11. Core APIs

- POST /capture: stores evidence events with SHA-256 hash.
- GET /api/evidence: returns latest evidence logs.
- POST /report: creates complaint/report by aggregating recent evidence.