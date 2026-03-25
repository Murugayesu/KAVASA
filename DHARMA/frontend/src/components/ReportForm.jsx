import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileWarning, ShieldAlert, ArrowRight, CheckCircle2, Search, Database } from 'lucide-react';

export default function ReportForm() {
  const [formData, setFormData] = useState({ targetUrl: '', reporterIp: '' });
  const [loading, setLoading] = useState(false);
  const [caseId, setCaseId] = useState(null);
  
  // KAVASA Reports State
  const [kavasaReports, setKavasaReports] = useState([]);
  const [fetchingReports, setFetchingReports] = useState(false);
  const [selectedReportHash, setSelectedReportHash] = useState(null);

  const handleFetchReports = async () => {
    setFetchingReports(true);
    try {
      const res = await fetch('http://localhost:5001/api/reports');
      const data = await res.json();
      setKavasaReports(data);
    } catch(err) {
      console.error(err);
    }
    setFetchingReports(false);
  };

  const selectReport = (report) => {
    setFormData({
      targetUrl: report.targetUrl || '',
      reporterIp: report.reporterIp || ''
    });
    setSelectedReportHash(report.reportHash);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // simulated evidence array, putting the selected report hash if found
      const evidenceArray = selectedReportHash ? [selectedReportHash] : [];

      const response = await fetch('http://localhost:5003/api/report-case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'U' + Math.floor(Math.random() * 900),
          targetUrl: formData.targetUrl,
          reporterIp: formData.reporterIp || '192.168.1.' + Math.floor(Math.random() * 255),
          evidenceHashes: evidenceArray 
        })
      });
      const data = await response.json();
      if(data.case_id) {
        setCaseId(data.case_id);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  if (caseId) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl mx-auto mt-20 p-8 bg-slate-900/80 backdrop-blur-xl border border-emerald-500/40 rounded-2xl shadow-[0_0_50px_rgba(16,185,129,0.15)] text-center">
        <CheckCircle2 className="w-20 h-20 text-emerald-400 mx-auto mb-6" />
        <h2 className="text-3xl font-extrabold text-white mb-2">Complaint Registered</h2>
        <p className="text-slate-400 mb-8">Your case has been securely logged on the DHARMA network.</p>
        <div className="bg-slate-950 p-6 rounded-xl border border-white/5 mb-8">
          <p className="text-sm text-slate-500 font-bold uppercase tracking-widest mb-2">Your Official Case ID</p>
          <p className="text-5xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-emerald-400">{caseId}</p>
        </div>
        <p className="text-sm text-amber-400/80 mb-6 flex items-center justify-center gap-2"><ShieldAlert className="w-4 h-4"/> Please save this ID to track your case.</p>
        <a href={`/track?id=${caseId}`} className="inline-flex items-center gap-2 px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition-colors">
          Track Status Now <ArrowRight className="w-5 h-5"/>
        </a>
      </motion.div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto flex gap-6 items-start mt-6">
      
      {/* LEFT: Kavasa Integrator */}
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="w-1/3 min-w-[320px] bg-slate-900/60 backdrop-blur-xl border border-indigo-500/30 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <Database className="w-5 h-5 text-indigo-400" />
          <h3 className="font-bold text-white tracking-wide">KAVASAYUHA Link</h3>
        </div>
        <p className="text-xs text-slate-400 mb-6 leading-relaxed">Fetch automated threat reports evaluated by KAVASAYUHA to pre-fill your formal complaint.</p>
        
        <button 
          onClick={handleFetchReports}
          disabled={fetchingReports}
          className="w-full flex items-center justify-center gap-2 bg-indigo-900/40 hover:bg-indigo-800/60 border border-indigo-500/40 text-indigo-200 py-3 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
        >
          {fetchingReports ? <span className="animate-spin text-xl">🌀</span> : <Search className="w-4 h-4"/>}
          {fetchingReports ? 'SYNCING...' : 'FETCH SYSTEM REPORTS'}
        </button>

        {kavasaReports.length > 0 && (
          <div className="mt-6 space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
            {kavasaReports.map(rep => (
              <div 
                key={rep._id} 
                onClick={() => selectReport(rep)}
                className={`p-3 rounded-xl border cursor-pointer hover:border-purple-400 transition-all ${selectedReportHash === rep.reportHash ? 'bg-purple-900/40 border-purple-400' : 'bg-slate-950 border-white/10'}`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-slate-500">{new Date(rep.createdAt || rep.created_at || Date.now()).toLocaleTimeString()}</span>
                  <span className="text-[10px] bg-emerald-900/40 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/30">{rep.totalEvidenceAttached} Logs</span>
                </div>
                <div className="text-sm text-slate-300 truncate font-mono">{rep.targetUrl || 'OS Event'}</div>
                <div className="text-xs text-slate-500 mt-2 flex gap-2 overflow-hidden">
                  <span className="truncate">Hash: {rep.reportHash}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* RIGHT: Complaint Form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex-1 p-8 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
        <div className="flex items-center gap-4 mb-8 border-b border-white/5 pb-6">
          <div className="p-3 bg-red-500/20 rounded-xl border border-red-500/30 text-red-400">
            <FileWarning className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">File Cyber Complaint</h2>
            <p className="text-slate-400 text-sm">Evidence monitored by KAVASA will be auto-linked.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Suspicious URL / Target Domain</label>
            <input 
              type="text" 
              required
              className="w-full bg-slate-950 border border-slate-800 text-white px-4 py-3 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all placeholder:text-slate-600 font-mono"
              placeholder="e.g. tracking-pixel-evil.com"
              value={formData.targetUrl}
              onChange={(e) => setFormData({...formData, targetUrl: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">Your IP (Optional / Auto-detected)</label>
            <input 
              type="text" 
              className="w-full bg-slate-950 border border-slate-800 text-slate-400 px-4 py-3 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all placeholder:text-slate-700 font-mono"
              placeholder="Auto-detecting..."
              value={formData.reporterIp}
              onChange={(e) => setFormData({...formData, reporterIp: e.target.value})}
            />
          </div>

          <div className={`p-4 rounded-xl flex items-start gap-4 transition-all border ${selectedReportHash ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-purple-900/20 border-purple-500/30'}`}>
            <ShieldAlert className={`w-5 h-5 shrink-0 mt-0.5 ${selectedReportHash ? 'text-emerald-400' : 'text-purple-400'}`} />
            <div className="text-sm leading-relaxed">
              <strong className={`block mb-1 ${selectedReportHash ? 'text-emerald-300' : 'text-purple-300'}`}>
                {selectedReportHash ? 'Hash Cryptographically Linked' : 'KAVASAYUHA Integration Active'}
              </strong> 
              <span className={selectedReportHash ? 'text-emerald-200/70 font-mono text-xs break-all' : 'text-purple-200/80'}>
                {selectedReportHash ? `Bound Evidence payload: ${selectedReportHash}` : 'Evidence evaluated locally by KAVASAYUHA will be securely linked to this case upon submission.'}
              </span>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl flex justify-center items-center shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] transition-all disabled:opacity-50 tracking-wider"
          >
            {loading ? 'SECURING CASE DATA...' : 'SUBMIT COMPLAINT'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
