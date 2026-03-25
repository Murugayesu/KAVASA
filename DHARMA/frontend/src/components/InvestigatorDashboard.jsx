import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ChevronRight, Search, Filter, ShieldCheck, Activity, Eye, X } from 'lucide-react';

export default function InvestigatorDashboard() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCase, setSelectedCase] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [filter, setFilter] = useState('ALL');

  const fetchCases = async () => {
    try {
      const res = await fetch('http://localhost:5003/api/cases');
      const data = await res.json();
      setCases(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCases();
    const int = setInterval(fetchCases, 5000);
    return () => clearInterval(int);
  }, []);

  const handleUpdateStatus = async (caseId, newStatus) => {
    setUpdating(true);
    try {
      await fetch('http://localhost:5003/api/update-status', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ case_id: caseId, status: newStatus, officer_id: 'OFFICER_007' })
      });
      fetchCases();
      setSelectedCase(null);
    } catch (err) {
      console.error(err);
    }
    setUpdating(false);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'REPORTED': return 'bg-amber-500/20 text-amber-400 border-amber-500/50';
      case 'UNDER REVIEW': return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
      case 'INVESTIGATING': return 'bg-purple-500/20 text-purple-400 border-purple-500/50';
      case 'ACTION TAKEN': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50';
      case 'CLOSED': return 'bg-slate-800 text-slate-400 border-slate-700';
      default: return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  const filteredCases = filter === 'ALL' ? cases : cases.filter(c => c.status === filter);

  return (
    <div className="h-[calc(100vh-140px)] flex gap-6">
      
      {/* Left Sidebar - Active Cases List */}
      <div className="w-1/3 min-w-[350px] bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
        <div className="p-5 border-b border-white/5 bg-slate-900/50 shrink-0">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-400" /> Live Cases
            </h2>
            <div className="bg-emerald-900/30 text-emerald-400 text-xs font-bold px-3 py-1 rounded-full border border-emerald-500/30 flex items-center gap-2 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping absolute"></span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 relative"></span>
              LIVE SYNC
            </div>
          </div>
          
          <div className="flex gap-2 mb-4">
            <select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-xs font-bold text-slate-300 rounded-lg px-3 py-2 outline-none cursor-pointer flex-1"
            >
              <option value="ALL">ALL CASES</option>
              <option value="REPORTED">REPORTED (NEW)</option>
              <option value="UNDER REVIEW">UNDER REVIEW</option>
              <option value="INVESTIGATING">INVESTIGATING</option>
              <option value="CLOSED">CLOSED</option>
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {loading ? (
            <div className="text-center p-8 text-slate-500">Syncing database...</div>
          ) : filteredCases.length === 0 ? (
            <div className="text-center p-8 text-slate-500 italic">No cases found.</div>
          ) : (
            filteredCases.map(c => (
              <motion.div 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }}
                key={c._id || c.case_id} 
                onClick={() => setSelectedCase(c)}
                className={`p-4 rounded-xl cursor-pointer border transition-all ${selectedCase?.case_id === c.case_id ? 'bg-slate-800 border-purple-500 shadow-[0_0_20px_rgba(147,51,234,0.15)]' : 'bg-slate-950/50 border-white/5 hover:border-white/20'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-mono text-white font-bold tracking-wider">{c.case_id}</span>
                  <span className="text-xs text-slate-500">{new Date(c.created_at).toLocaleTimeString()}</span>
                </div>
                <div className="truncate text-sm text-slate-400 mb-3" title={c.target_url}>{c.target_url || 'Unknown Vector'}</div>
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-black tracking-widest px-2 py-1 rounded-md border ${getStatusColor(c.status)}`}>
                    {c.status}
                  </span>
                  <ChevronRight className={`w-4 h-4 ${selectedCase?.case_id === c.case_id ? 'text-purple-400' : 'text-slate-600'}`}/>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Right - Case Analysis View */}
      <div className="flex-1 bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-2xl flex flex-col overflow-hidden shadow-2xl relative">
        {!selectedCase ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
            <Eye className="w-16 h-16 mb-4 opacity-20" />
            <h3 className="text-xl font-medium">Investigator Protocol Online</h3>
            <p className="text-sm mt-2 opacity-70">Select a case from the queue to review evidence and update status.</p>
          </div>
        ) : (
          <div className="flex flex-col h-full absolute inset-0">
            <div className="p-6 border-b border-white/5 bg-slate-900/80 flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-black text-white font-mono flex items-center gap-3">
                  {selectedCase.case_id}
                  <span className={`text-xs font-black tracking-widest px-2 py-1 rounded-md border ${getStatusColor(selectedCase.status)}`}>
                    {selectedCase.status}
                  </span>
                </h2>
                <p className="text-sm text-slate-400 mt-2 flex gap-4">
                  <span>Reported by: <span className="text-slate-200">{selectedCase.user_id}</span></span>
                  <span>IP Trace: <span className="font-mono text-purple-300">{selectedCase.reporter_ip || 'Hidden'}</span></span>
                </p>
              </div>
              <button onClick={() => setSelectedCase(null)} className="p-2 hover:bg-white/10 rounded-lg text-slate-400 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              <div className="bg-slate-950 rounded-xl p-5 border border-white/5">
                <h3 className="text-sm border-b border-white/5 pb-3 mb-4 font-bold text-slate-400">THREAT VECTOR</h3>
                <div className="font-mono text-red-400 bg-red-950/20 p-4 rounded-lg border border-red-500/20 break-all text-lg shadow-inner">
                  {selectedCase.target_url || 'NO_URL_PROVIDED'}
                </div>
              </div>

              <div className="bg-slate-950 rounded-xl p-5 border border-white/5">
                <h3 className="text-sm border-b border-white/5 pb-3 mb-4 font-bold text-slate-400 flex items-center justify-between">
                  <span>FORENSIC EVIDENCE (KAVASA INTEGRATION)</span>
                </h3>
                <div className="bg-slate-900 p-8 rounded-lg flex flex-col items-center justify-center border border-white/5 text-center">
                  <ShieldCheck className="w-12 h-12 text-emerald-500/50 mb-4" />
                  <p className="text-slate-300 font-medium">Evidence Cryptographically Secured</p>
                  <p className="text-sm text-slate-500 mt-2 max-w-sm">
                    Hashes linked to this case are preserved on the database. In a production environment, you would decrypt payloads here.
                  </p>
                </div>
              </div>

            </div>

            <div className="p-6 border-t border-white/5 bg-slate-900/80 shrink-0">
              <h3 className="text-xs font-bold text-slate-500 mb-3 tracking-widest">UPDATE CASE STATUS</h3>
              <div className="flex gap-3">
                {['UNDER REVIEW', 'INVESTIGATING', 'ACTION TAKEN', 'CLOSED'].map(status => (
                  <button
                    key={status}
                    onClick={() => handleUpdateStatus(selectedCase.case_id, status)}
                    disabled={updating || selectedCase.status === status}
                    className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all border 
                      ${selectedCase.status === status 
                        ? getStatusColor(status) + ' opacity-50 cursor-not-allowed' 
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white'}
                    `}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
