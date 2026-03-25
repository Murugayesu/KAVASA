import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import ReportForm from './components/ReportForm';
import CaseTracker from './components/CaseTracker';
import InvestigatorDashboard from './components/InvestigatorDashboard';
import { Shield, LayoutDashboard, ActivitySquare, AlertCircle } from 'lucide-react';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col font-sans">
        <header className="flex items-center justify-between p-6 border-b border-white/10 shrink-0 bg-slate-900/30 backdrop-blur-md sticky top-0 z-50">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.3)]">
              <Shield className="text-purple-400 w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                DHARMA <span className="text-purple-400 font-light text-2xl">| PORTAL</span>
              </h1>
              <p className="text-slate-400 text-sm mt-1 font-medium tracking-wide">CASE MANAGEMENT SYSTEM</p>
            </div>
          </div>
          <nav className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 text-sm font-bold text-slate-300 hover:text-purple-400 transition-colors">
              <AlertCircle className="w-4 h-4" /> REPORT
            </Link>
            <Link to="/track" className="flex items-center gap-2 text-sm font-bold text-slate-300 hover:text-purple-400 transition-colors">
              <ActivitySquare className="w-4 h-4" /> TRACK CASE
            </Link>
            <Link to="/investigator" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 text-sm font-bold text-emerald-400 border border-emerald-500/30 hover:bg-slate-700 transition-colors shadow-[0_0_10px_rgba(16,185,129,0.1)]">
              <LayoutDashboard className="w-4 h-4" /> INVESTIGATOR
            </Link>
          </nav>
        </header>

        <main className="flex-1 p-8 max-w-[1600px] w-full mx-auto relative z-10">
          <Routes>
            <Route path="/" element={<ReportForm />} />
            <Route path="/track" element={<CaseTracker />} />
            <Route path="/investigator" element={<InvestigatorDashboard />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
