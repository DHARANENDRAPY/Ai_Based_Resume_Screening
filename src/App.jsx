import React, { useState, useEffect } from 'react';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import ResumeUpload from './components/dashboard/ResumeUpload';
import CandidateTable from './components/dashboard/CandidateTable';
import CandidateDetails from './components/dashboard/CandidateDetails';
import AIFeedbackPanel from './components/dashboard/AIFeedbackPanel';
import CandidatesPage from './components/dashboard/CandidatesPage';
import JobOpeningsPage from './components/dashboard/JobOpeningsPage';
import AIAnalyticsPage from './components/dashboard/AIAnalyticsPage';
import { api } from './services/api';
import { Users, CheckCircle2, XCircle } from 'lucide-react';

function App() {
  const [activeView, setActiveView] = useState('Dashboard');

  // ── Dashboard State ──────────────────────────────────────
  const [stats, setStats] = useState({ total_candidates: 0, selected: 0, rejected: 0 });
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [activeJobId, setActiveJobId] = useState('');

  // Candidates page selection
  const [selectedLiveCandidate, setSelectedLiveCandidate] = useState(null);

  const [latestBatchId, setLatestBatchId] = useState(null);

  // Load dashboard data on mount and view switch
  useEffect(() => {
    if (activeView === 'Dashboard') {
      refreshDashboard();
    }
  }, [activeView]);

  const refreshDashboard = async (batchId = null) => {
    try {
      const currentBatch = batchId || latestBatchId;
      if (batchId) setLatestBatchId(batchId);

      const [statsData, candidatesData, jobsData] = await Promise.all([
        api.getStats(),
        api.getCandidates(null, currentBatch),
        api.getJobs(),
      ]);
      setStats(statsData);
      setCandidates(candidatesData);
      setJobs(jobsData);
      // Auto-select first job for upload convenience
      if (jobsData.length > 0 && !activeJobId) {
        setActiveJobId(String(jobsData[0].id));
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  };

  const handleJobAnalyzed = (job) => {
    setActiveJobId(String(job.id));
    refreshDashboard();
  };

  return (
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      <Navbar />

      <div className="flex flex-1 w-full max-w-max_width mx-auto overflow-hidden">
        <Sidebar
          activeView={activeView}
          onViewChange={(view) => {
            setActiveView(view);
            setSelectedLiveCandidate(null);
          }}
        />

        {/* ── DASHBOARD ─────────────────────────────────────── */}
        {activeView === 'Dashboard' && (
          <main className="flex-1 p-gutter overflow-y-auto bg-background w-full">
            {/* Page Header */}
            <header className="mb-gutter flex justify-between items-end">
              <div>
                <h1 className="font-h1 text-h1 text-on-surface mb-unit">Dashboard</h1>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Manage job descriptions and candidate screenings.
                </p>
              </div>
            </header>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-md mb-gutter">
              {[
                { label: 'Total Candidates', value: stats.total_candidates, icon: <Users size={24} />, iconBg: 'bg-primary-fixed', iconColor: 'text-primary' },
                { label: 'Selected', value: stats.selected, icon: <CheckCircle2 size={24} />, iconBg: 'bg-tertiary-container/20', iconColor: 'text-tertiary' },
                { label: 'Rejected', value: stats.rejected, icon: <XCircle size={24} />, iconBg: 'bg-error-container', iconColor: 'text-error' },
              ].map(card => (
                <div key={card.label} className="bg-surface-container-lowest rounded-xl p-lg ambient-shadow border border-surface-variant flex items-center justify-between">
                  <div>
                    <p className="font-label-md text-label-md text-on-surface-variant mb-xs">{card.label}</p>
                    <p className="font-display text-display text-on-surface">{card.value}</p>
                  </div>
                  <div className={`h-12 w-12 rounded-full ${card.iconBg} flex items-center justify-center ${card.iconColor}`}>
                    {card.icon}
                  </div>
                </div>
              ))}
            </div>

            {/* 2-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-md items-start">

              {/* ── LEFT: Upload + Candidate Table ── */}
              <div className="lg:col-span-7 flex flex-col gap-md">
                <div className="bg-surface-container-lowest rounded-xl p-lg ambient-shadow border border-surface-variant">
                  <ResumeUpload
                    activeJobId={activeJobId}
                    jobs={jobs}
                    onUploaded={refreshDashboard}
                  />
                </div>
                <CandidateTable
                  candidates={candidates}
                  selectedId={selectedCandidate?.id}
                  onSelect={setSelectedCandidate}
                />
              </div>

              {/* ── RIGHT: Candidate Details + AI Feedback ── */}
              <div className="lg:col-span-5 flex flex-col gap-md">
                <CandidateDetails candidate={selectedCandidate} />
                <AIFeedbackPanel candidate={selectedCandidate} />
              </div>
            </div>
          </main>
        )}

        {/* ── CANDIDATES PAGE ───────────────────────────────── */}
        {activeView === 'Candidates' && !selectedLiveCandidate && (
          <CandidatesPage onSelectCandidate={setSelectedLiveCandidate} />
        )}

        {activeView === 'Candidates' && selectedLiveCandidate && (
          <main className="flex-1 p-gutter overflow-y-auto bg-background w-full">
            <div className="max-w-max_width mx-auto">
              <button
                onClick={() => setSelectedLiveCandidate(null)}
                className="mb-md flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors font-label-md text-label-md"
              >
                ← Back to Candidates
              </button>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-md">
                <CandidateDetails candidate={selectedLiveCandidate} />
                <AIFeedbackPanel candidate={selectedLiveCandidate} />
              </div>
            </div>
          </main>
        )}

        {/* ── JOB OPENINGS ─────────────────────────────────── */}
        {activeView === 'Job Openings' && <JobOpeningsPage />}

        {/* ── AI ANALYTICS ─────────────────────────────────── */}
        {activeView === 'AI Analytics' && <AIAnalyticsPage />}

        {/* ── FALLBACK ─────────────────────────────────────── */}
        {!['Dashboard', 'Candidates', 'Job Openings', 'AI Analytics'].includes(activeView) && (
          <main className="flex-1 p-gutter overflow-y-auto bg-background w-full flex items-center justify-center">
            <div className="text-center text-on-surface-variant">
              <h2 className="font-h2 text-h2 mb-2">{activeView}</h2>
              <p className="font-body-md text-body-md">This view is currently under construction.</p>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}

export default App;
