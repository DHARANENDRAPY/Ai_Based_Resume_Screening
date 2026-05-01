import React, { useState, useEffect } from 'react';
import {
  Calendar,
  ChevronDown,
  Download,
  FileText,
  TrendingUp,
  Star,
  Info,
  Timer,
  History,
  Users,
  Briefcase
} from 'lucide-react';
import { api } from '../../services/api';

const AIAnalyticsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStats()
      .then(data => setStats(data))
      .catch(err => console.error('Analytics fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  // Derived display values
  const total = stats?.total_candidates ?? 0;
  const selected = stats?.selected ?? 0;
  const rejected = stats?.rejected ?? 0;
  const pending = stats?.pending ?? 0;
  const interviewing = stats?.interviewing ?? 0;
  const totalJobs = stats?.total_jobs ?? 0;
  const avgScore = stats?.avg_match_score ?? 0;

  // Funnel percentages (relative to total)
  const pctScreened = total > 0 ? Math.round(((selected + rejected + interviewing) / total) * 100) : 0;
  const pctInterviewed = total > 0 ? Math.round((interviewing / total) * 100) : 0;
  const pctSelected = total > 0 ? Math.round((selected / total) * 100) : 0;

  // Estimated time saved: assume each resume takes 45 min manually, AI does it in 2 min
  const timeSavedHrs = total > 0 ? Math.round((total * 43) / 60) : 0;

  return (
    <main className="flex-1 p-gutter overflow-y-auto bg-background w-full">
      <div className="max-w-max_width mx-auto w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-lg">
          <div>
            <h1 className="font-display text-display text-on-surface mb-unit">AI Analytics Overview</h1>
            <p className="font-body-md text-body-md text-on-surface-variant">Live insights and performance metrics from HireAI processing.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-variant transition-colors shadow-sm">
              <Calendar size={18} /> All Time <ChevronDown size={18} />
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:bg-surface-tint transition-colors shadow-sm">
              <Download size={18} /> Export
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20 text-on-surface-variant">Loading live analytics...</div>
        ) : (
          <>
            {/* KPI Row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter mb-gutter">
              {/* KPI 1: Total Resumes */}
              <div className="col-span-1 md:col-span-3 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <FileText size={20} />
                    <h3 className="font-h3 text-h3">Total Screened</h3>
                  </div>
                </div>
                <div>
                  <div className="font-display text-[40px] leading-tight font-bold text-on-surface mb-2">{total}</div>
                  <div className="flex items-center gap-2 text-tertiary">
                    <TrendingUp size={16} />
                    <span className="font-label-sm text-label-sm">Resumes processed</span>
                  </div>
                </div>
              </div>

              {/* KPI 2: Avg Match Score */}
              <div className="col-span-1 md:col-span-3 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <Star size={20} />
                    <h3 className="font-h3 text-h3">Avg Match Score</h3>
                  </div>
                  <Info size={20} className="text-outline" />
                </div>
                <div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="font-display text-[40px] leading-tight font-bold text-primary">{avgScore}%</span>
                  </div>
                  <div className="flex items-center gap-2 text-tertiary">
                    <TrendingUp size={16} />
                    <span className="font-label-sm text-label-sm">AI TF-IDF cosine score</span>
                  </div>
                </div>
              </div>

              {/* KPI 3: Time Saved */}
              <div className="col-span-1 md:col-span-3 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <Timer size={20} />
                    <h3 className="font-h3 text-h3">Time Saved by AI</h3>
                  </div>
                  <Info size={20} className="text-outline" />
                </div>
                <div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="font-display text-[40px] leading-tight font-bold text-on-surface">{timeSavedHrs}</span>
                    <span className="font-h2 text-h2 text-on-surface-variant">Hrs</span>
                  </div>
                  <div className="flex items-center gap-2 text-secondary">
                    <History size={16} />
                    <span className="font-label-sm text-label-sm">vs. manual review @ 45 min each</span>
                  </div>
                </div>
              </div>

              {/* KPI 4: Job Openings */}
              <div className="col-span-1 md:col-span-3 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex flex-col justify-between">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <Briefcase size={20} />
                    <h3 className="font-h3 text-h3">Active Jobs</h3>
                  </div>
                </div>
                <div>
                  <div className="font-display text-[40px] leading-tight font-bold text-on-surface mb-2">{totalJobs}</div>
                  <div className="flex items-center gap-2 text-primary">
                    <Users size={16} />
                    <span className="font-label-sm text-label-sm">{total} total applicants</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
              {/* Hiring Pipeline Funnel */}
              <div className="col-span-1 md:col-span-6 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex flex-col">
                <h2 className="font-h2 text-h2 text-on-surface mb-6">Hiring Pipeline Funnel</h2>
                {total === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-on-surface-variant">Upload resumes to see the funnel.</div>
                ) : (
                  <div className="flex-1 flex flex-col justify-center items-center gap-2 w-full max-w-sm mx-auto">
                    <div className="w-full relative group">
                      <div className="bg-primary-fixed h-12 rounded flex items-center justify-between px-4 transition-all group-hover:bg-primary-fixed-dim">
                        <span className="font-label-md text-label-md text-on-primary-fixed">Applied</span>
                        <span className="font-h3 text-h3 text-on-primary-fixed">{total}</span>
                      </div>
                    </div>
                    <div className="w-11/12 relative group">
                      <div className="bg-secondary-container h-12 rounded flex items-center justify-between px-4 transition-all group-hover:bg-secondary-fixed">
                        <span className="font-label-md text-label-md text-on-secondary-container">Pending / Screening</span>
                        <span className="font-h3 text-h3 text-on-secondary-container">{pending}</span>
                      </div>
                      <div className="absolute -top-3 -right-10 font-caption text-caption text-outline bg-surface-container px-2 py-1 rounded-full shadow-sm">
                        {total > 0 ? Math.round((pending / total) * 100) : 0}%
                      </div>
                    </div>
                    <div className="w-3/4 relative group">
                      <div className="bg-primary/60 h-12 rounded flex items-center justify-between px-4 text-white transition-all group-hover:bg-primary/80">
                        <span className="font-label-md text-label-md">Interviewing</span>
                        <span className="font-h3 text-h3">{interviewing}</span>
                      </div>
                      <div className="absolute -top-3 -right-10 font-caption text-caption text-outline bg-surface-container px-2 py-1 rounded-full shadow-sm">{pctInterviewed}%</div>
                    </div>
                    <div className="w-1/2 relative group">
                      <div className="bg-primary h-12 rounded flex items-center justify-between px-4 text-white transition-all group-hover:bg-surface-tint">
                        <span className="font-label-md text-label-md">Selected</span>
                        <span className="font-h3 text-h3">{selected}</span>
                      </div>
                      <div className="absolute -top-3 -right-10 font-caption text-caption text-outline bg-surface-container px-2 py-1 rounded-full shadow-sm">{pctSelected}%</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Candidate Status Breakdown */}
              <div className="col-span-1 md:col-span-6 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex flex-col">
                <h2 className="font-h2 text-h2 text-on-surface mb-6">Candidate Status Breakdown</h2>
                <div className="flex-1 flex flex-col justify-center gap-4">
                  {[
                    { label: 'Pending', value: pending, color: 'bg-surface-variant', total },
                    { label: 'Interviewing', value: interviewing, color: 'bg-secondary-container', total },
                    { label: 'Selected', value: selected, color: 'bg-tertiary', total },
                    { label: 'Rejected', value: rejected, color: 'bg-error', total },
                  ].map(({ label, value, color }) => (
                    <div key={label}>
                      <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant mb-1">
                        <span>{label}</span>
                        <span>{value} {total > 0 ? `(${Math.round((value / total) * 100)}%)` : ''}</span>
                      </div>
                      <div className="w-full bg-surface-variant rounded-full h-2.5">
                        <div
                          className={`${color} h-2.5 rounded-full transition-all duration-700`}
                          style={{ width: total > 0 ? `${(value / total) * 100}%` : '0%' }}
                        ></div>
                      </div>
                    </div>
                  ))}
                  {total === 0 && (
                    <p className="text-on-surface-variant text-center font-body-md text-body-md">No candidates yet. Upload resumes to see data.</p>
                  )}
                </div>
              </div>

              {/* Avg Match Score Gauge */}
              <div className="col-span-1 md:col-span-4 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex flex-col">
                <h2 className="font-h2 text-h2 text-on-surface mb-6">Match Quality</h2>
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div className="relative w-40 h-40 rounded-full flex items-center justify-center"
                    style={{ background: `conic-gradient(var(--color-primary, #0058be) 0% ${avgScore}%, var(--color-surface-variant, #e0e0e0) ${avgScore}% 100%)` }}>
                    <div className="absolute inset-4 bg-surface-container-lowest rounded-full flex items-center justify-center flex-col">
                      <span className="font-h2 text-h2 text-on-surface">{avgScore}%</span>
                      <span className="font-caption text-caption text-on-surface-variant">Avg Match</span>
                    </div>
                  </div>
                  <p className="mt-6 font-body-md text-body-md text-on-surface-variant text-center">
                    Based on TF-IDF cosine similarity between resumes and job descriptions.
                  </p>
                </div>
              </div>

              {/* Screening Time Efficiency (static comparison bars) */}
              <div className="col-span-1 md:col-span-8 bg-surface-container-lowest rounded-xl border border-outline-variant p-lg shadow-sm flex flex-col">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="font-h2 text-h2 text-on-surface">Screening Time Efficiency (Hrs)</h2>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-surface-variant"></div>
                      <span className="font-caption text-caption text-on-surface-variant">Manual</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-primary"></div>
                      <span className="font-caption text-caption text-on-surface-variant">HireAI</span>
                    </div>
                  </div>
                </div>
                <div className="flex-1 flex items-end gap-4 h-full min-h-[200px] pb-6 pt-4 border-b border-outline-variant">
                  {[
                    { label: 'Resume Review', manual: 90, ai: 20 },
                    { label: 'Initial Outreach', manual: 70, ai: 15 },
                    { label: 'Skills Assessment', manual: 85, ai: 40 },
                    { label: 'Interview Prep', manual: 60, ai: 50 },
                  ].map(({ label, manual, ai }) => (
                    <div key={label} className="flex-1 flex justify-center gap-1 h-full items-end group relative">
                      <div className="w-8 bg-surface-variant rounded-t transition-all" style={{ height: `${manual}%` }}></div>
                      <div className="w-8 bg-primary rounded-t transition-all group-hover:bg-surface-tint" style={{ height: `${ai}%` }}></div>
                      <div className="absolute -bottom-6 w-full text-center font-caption text-caption text-on-surface-variant text-[10px]">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default AIAnalyticsPage;
