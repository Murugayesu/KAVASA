<div align="center">
  <h1>🛡️ KAVASA</h1>
  <h3>Digital CCTV for Cybercrime Evidence</h3>
  <br />
</div>

## 🧠 1. The Core Problem
By the time law enforcement begins investigating a cybercrime, the evidence is already gone. 

In the real world, when a user is compromised: 
1. They visit a phishing link or download cracked software.
2. The attacker triggers the payload.
3. The user reports the crime days later.
4. **The attacker has already erased all local logs and traces.**

There is currently no direct, highly-secure pipeline between a compromised device and cybercrime nodal agencies. **Until KAVASA.**

---

## 💡 2. The Innovation (What KAVASA is)
To solve this, we built a **Distributed Endpoint Detection & Response (EDR) System** completely tailored for zero-latency evidence collection. Think of KAVASA as a **"Digital CCTV"** for cybercrime.

Instead of waiting for a manual report, KAVASA operates actively in the background, hunting for early-stage indicators of compromise (IOCs). When an anomaly is detected, it freezes the telemetry, generates a **Mathematical Cryptographic Hash (SHA-256)**, and instantly beams the immutable evidence straight to a remote database. 

If an attacker tries to delete the logs on the local machine ten seconds later, it does not matter. The CCTV has already recorded them.

---

## 🏗️ 3. High-Level System Architecture

KAVASA operates across **Three Distinct Layers**:

### 🌐 Layer 1: The Browser Extension (The Scout)
A React/Vite-powered browser extension that acts as our first line of defense. 
- **Advanced Heuristics:** Intercepts URLs containing direct IP addresses, unauthorized Top-Level Domains, or suspicious keywords (`login`, `verify`).
- **DOM Injection:** Deploys a `content.js` payload to immediately capture browser configuration, UserAgent, OS details, and simulate/track phishing click outcomes.
- **Download Trapping:** Actively monitors the `chrome.downloads` API. If a user downloads an executable, the extension intercepts it and fires an alert.

### 💻 Layer 2: The Lightweight OS Agent (The Sentinel)
Because true cyber forensics requires OS-level evidence, KAVASA deploys a highly-optimized Python desktop service.
- **Silent Pulse:** Scans the machine's RAM and running processes every 5 seconds.
- **Threat Matching:** Actively compares the system state against known hacker signatures (e.g., `keylogger`, `crack`, `mimikatz`).
- **Zero-Trust Transfer:** Safely transmits Endpoint Telemetry without alerting the user or the attacker until absolutely necessary.

### 🗄️ Layer 3: Immutable Evidence Engine (The Vault)
A Node.js/Express backend completely decoupled from the endpoint, storing data on a remote **MongoDB Atlas** cluster.
- **SHA-256 Hashing:** Every single telemetry payload is instantly hashed upon arrival, creating a mathematically verifiable proof of evidence tampering.
- **Investigator Dashboard:** A beautifully designed glassmorphic web portal (`/dashboard`) equipped with a **3-Tiered Alert System**: Audio sirens, visual screen flashes, and native desktop notifications whenever an active attack event streams in.
- **1-Click Cybercrime Report:** Bundles all scattered evidence logs into one massive, hashed Case File.

---

## ⚙️ 4. Technical Implementation & Stack

- **Frontend / Extension:** React.js, Vite, Tailwind CSS v4, Manifest V3
- **OS Agent:** Python 3, `psutil`, `requests`, `hashlib` 
- **Backend APIs:** Node.js, Express.js
- **Database:** MongoDB Atlas & Mongoose
- **Security:** Native Cryptographic Hashing (`crypto` module)

---

## 🚀 5. How to Run the Demo Locally

To see KAVASA in action, you need to spin up all 3 layers.

### Step 1: Start the Evidence Engine
1. Navigate to the `backend` folder.
2. Edit `.env` to include your `MONGO_URI`.
3. Run `npm install` then `node server.js`.
4. Open `http://localhost:5000/dashboard` in your browser.

### Step 2: Load the Browser Extension
1. Go to `chrome://extensions/`
2. Enable **Developer Mode**.
3. Click "Load Unpacked" and select the `extension/dist` folder.
4. Try clicking a bad link or initiating a file download to see the dashboard siren sound!

### Step 3: Launch the OS Sentinel
1. Open a new terminal and navigate to the `os_agent` folder.
2. Run `pip install -r requirements.txt`.
3. Run `python agent.py`.
4. *Demo Trick:* Rename `notepad.exe` to `crack.exe` on your desktop and launch it. Watch the OS Agent instantly catch the threat and beam it to the secure dashboard!


🥇 Option 1: AWS (Most Professional Choice)

👉 Use combination:

S3 (storage) → evidence blobs
KMS (Key Management Service) → encryption keys
IAM → access control
🔐 Why AWS is strong:
Encryption at rest (AES-256)
Encryption in transit (TLS)
Hardware Security Modules (HSM)
Fine-grained permissions

Self-Hosted (Advanced but 🔥)
VPS (DigitalOcean / EC2)
MongoDB + encrypted storage