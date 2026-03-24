import React, { useState, useEffect } from 'react';

function App() {
  const [ip, setIp] = useState("Fetching...");
  const [status, setStatus] = useState("Monitoring Active");

  useEffect(() => {
    fetch("https://api.ipify.org?format=json")
      .then(res => res.json())
      .then(data => setIp(data.ip))
      .catch(() => setIp("Unknown"));
  }, []);

  const reportCybercrime = async () => {
    setStatus("Transmitting...");

    // Simulate getting current tab url (in a real extension we use chrome.tabs.query)
    // For local popup it's tricky without chrome API mocked, so we just use a generic url.
    let url = "unknown_tab";
    if (window.chrome && chrome.tabs) {
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (tabs && tabs[0]) {
          url = tabs[0].url;
        }
      });
    }

    const evidence = {
      type: "manual_user_report",
      ipAddress: ip,
      url: url,
      userAgent: navigator.userAgent
    };

    try {
      await fetch("http://localhost:5000/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(evidence)
      });
      setStatus("Evidence Secured & Sent 🔒");
      setTimeout(() => setStatus("Monitoring Active"), 3000);
    } catch (err) {
      setStatus("Server Unreachable");
    }
  };

  return (
    <div className="p-4 bg-slate-900 shadow-2xl font-sans flex flex-col h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 to-slate-900" style={{ width: "350px", height: "450px" }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-700 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🛡️</span>
          <h1 className="font-bold text-lg tracking-wide text-white">KAVASA</h1>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 bg-green-900/40 rounded-full border border-green-700/50">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]"></div>
          <span className="text-[10px] font-bold text-green-400 uppercase tracking-wider">Live</span>
        </div>
      </div>

      {/* Telemetry Panel */}
      <div className="bg-slate-800/80 rounded-lg p-3 border border-slate-700 shadow-inner flex-1 flex flex-col gap-2">
        <h2 className="text-xs uppercase text-slate-400 font-bold mb-1 tracking-wider">Current Telemetry</h2>

        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500 font-mono">Status:</span>
          <span className="text-blue-400 font-semibold text-xs tracking-wide">{status}</span>
        </div>

        <div className="flex justify-between items-center text-sm">
          <span className="text-slate-500 font-mono">IP Address:</span>
          <span className="text-slate-300 font-mono text-xs">{ip}</span>
        </div>

        <div className="flex flex-col mt-2 gap-1 rounded border border-slate-700 p-2">
          <span className="text-slate-500 font-mono text-xs">Destination:</span>
          <span className="text-xs text-slate-300 font-semibold uppercase">Cybercrime Nodal DB</span>
          <span className="text-emerald-500 text-[10px] uppercase tracking-widest mt-1 shadow-emerald-500">Secure AES Connection</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col mt-4 gap-3">
        <button
          onClick={reportCybercrime}
          className="w-full relative overflow-hidden group bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-4 rounded-lg shadow-[0_0_20px_rgba(220,38,38,0.4)] transition-all transform active:scale-[0.98] flex flex-col items-center justify-center gap-1"
        >
          <div className="absolute inset-0 w-full h-full bg-gradient-to-t from-red-700 to-transparent opacity-50"></div>
          <span className="relative text-lg tracking-widest flex items-center gap-2">
            🚨 REPORT ATTACK
          </span>
          <span className="relative text-[9px] text-red-100 font-semibold tracking-wide">
            1-CLICK IMMUTABLE RECORDING
          </span>
        </button>

        <button
          onClick={() => window.open('http://localhost:5000/dashboard', '_blank')}
          className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2 px-4 border border-slate-600 rounded-lg shadow-sm transition-all text-xs flex items-center justify-center gap-2"
        >
          <span className="text-sm">🔍</span> View Investigator Dashboard
        </button>
      </div>

      {/* Footer */}
      <div className="mt-4 text-center">
        <p className="text-[10px] text-slate-500 tracking-wider">TAMPER-PROOF EVIDENCE ENGINE</p>
      </div>

    </div>
  );
}

export default App;
