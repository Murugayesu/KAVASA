import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Activity, Clock, ShieldCheck, AlertTriangle, FileSearch, CheckCircle } from 'lucide-react';

const STATUS_FLOW = [
  { id: 'REPORTED', icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-400/20' },
  { id: 'UNDER REVIEW', icon: FileSearch, color: 'text-blue-400', bg: 'bg-blue-400/20' },
  { id: 'INVESTIGATING', icon: Activity, color: 'text-purple-400', bg: 'bg-purple-400/20' },
  { id: 'ACTION TAKEN', icon: ShieldCheck, color: 'text-emerald-400', bg: 'bg-emerald-400/20' },
  { id: 'CLOSED', icon: CheckCircle, color: 'text-slate-400', bg: 'bg-slate-400/20' }
];

export default function CaseTracker() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';
  
  const [searchInput, setSearchInput] = useState(initialId);
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchCase = async (id) => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`http://localhost:5003/api/case/${id}`);
      if (!res.ok) throw new Error('Case not found');
      const data = await res.json();
      setCaseData(data);
      setSearchParams({ id });
    } catch (err) {
      setError('Case not found. Please check the ID and try again.');
      setCaseData(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (initialId) fetchCase(initialId);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCase(searchInput);
  };

  const getStatusIndex = (status) => STATUS_FLOW.findIndex(s => s.id === status);

  return (
    <div className="max-w-4xl mx-auto mt-6">
      {/* Search Header */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-6 rounded-2xl shadow-xl flex gap-4 items-center mb-8">
        <form onSubmit={handleSearch} className="flex-1 flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Enter Case ID (e.g. EV1234)" 
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white pl-12 pr-4 py-4 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all font-mono text-lg uppercase shadow-inner"
            />
          </div>
          <button 
            type="submit"
            className="px-8 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(147,51,234,0.3)]"
          >
            TRACK
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex justify-center p-12">
          <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
        </div>
      )}

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 bg-red-950/50 border border-red-500/50 text-red-400 rounded-xl text-center font-medium">
          {error}
        </motion.div>
      )}

      {caseData && !loading && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Main Info */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-slate-900/80 backdrop-blur-xl border border-white/5 p-8 rounded-2xl shadow-xl">
              <div className="flex justify-between items-start mb-6 pb-6 border-b border-white/5">
                <div>
                  <h2 className="text-3xl font-black text-white font-mono">{caseData.complaint.case_id}</h2>
                  <p className="text-slate-400 mt-1">Reported on {new Date(caseData.complaint.created_at).toLocaleString()}</p>
                </div>
                <div className={`px-4 py-2 rounded-lg font-bold border flex items-center gap-2
                  ${caseData.complaint.status === 'CLOSED' ? 'bg-slate-800 border-slate-600 text-slate-300' : 
                    caseData.complaint.status === 'ACTION TAKEN' ? 'bg-emerald-900/40 border-emerald-500/50 text-emerald-400' :
                    'bg-purple-900/40 border-purple-500/50 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.2)]'}
                `}>
                  <Activity className="w-4 h-4" /> 
                  {caseData.complaint.status}
                </div>
              </div>

              {/* Timeline Flow */}
              <div className="py-4">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-8">Resolution Timeline</h3>
                <div className="relative">
                  {/* Line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-800"></div>

                  {STATUS_FLOW.map((stage, i) => {
                    const currentIndex = getStatusIndex(caseData.complaint.status);
                    const isCompleted = i <= currentIndex;
                    const isCurrent = i === currentIndex;
                    const Icon = stage.icon;

                    // Find corresponding log if it exists
                    const log = [...caseData.logs].reverse().find(l => l.action.includes(stage.id));

                    return (
                      <div key={stage.id} className="relative flex items-start gap-6 mb-8 last:mb-0 group">
                        <div className={`
                          w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-2 relative z-10 transition-all duration-500
                          ${isCompleted ? stage.bg + ' ' + stage.color + ' border-current shadow-[0_0_15px_currentColor]' : 'bg-slate-950 border-slate-800 text-slate-700'}
                          ${isCurrent ? 'scale-110' : ''}
                        `}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="pt-2">
                          <h4 className={`font-bold text-lg ${isCompleted ? 'text-white' : 'text-slate-600'}`}>{stage.id}</h4>
                          {log ? (
                            <p className="text-sm text-slate-400 mt-1 flex items-center gap-2">
                              <Clock className="w-3 h-3" /> {new Date(log.timestamp || log.created_at || Date.now()).toLocaleString()}
                            </p>
                          ) : (
                            isCurrent && <p className="text-sm text-purple-400 mt-1 animate-pulse">In Progress...</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-slate-900/80 backdrop-blur-xl border border-white/5 p-6 rounded-2xl shadow-xl">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Case Details</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">Target URL</p>
                  <p className="text-slate-300 font-mono text-sm break-all">{caseData.complaint.target_url || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Assigned Officer</p>
                  <p className="text-slate-300">{caseData.complaint.assigned_officer || 'Pending Assignment'}</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/80 backdrop-blur-xl border border-white/5 p-6 rounded-2xl shadow-xl">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center justify-between">
                <span>Linked Evidence</span>
                <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-xs">{caseData.evidence.length} Items</span>
              </h3>
              {caseData.evidence.length === 0 ? (
                <p className="text-sm text-slate-600 italic">No automated evidence linked.</p>
              ) : (
                <div className="space-y-3">
                  {caseData.evidence.map((ev, i) => (
                    <div key={i} className="p-3 bg-black/40 border border-white/5 rounded-lg flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div className="overflow-hidden">
                        <p className="text-xs text-slate-400 mb-0.5">Hash Record</p>
                        <p className="text-sm font-mono text-emerald-300 truncate">{ev.evidence_hash}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </motion.div>
      )}
    </div>
  );
}
