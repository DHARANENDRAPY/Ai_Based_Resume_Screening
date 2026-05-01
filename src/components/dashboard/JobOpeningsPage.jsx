import React, { useState, useEffect } from 'react';
import { Plus, ChevronDown, X, TrendingUp, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { cn } from '../../utils/cn';

const JobOpeningsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setIsLoading(true);
      const data = await api.getJobs();
      setJobs(data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    if (!newTitle || !newDesc) return;
    
    try {
      setIsSubmitting(true);
      await api.postJob(newTitle, newDesc);
      setIsModalOpen(false);
      setNewTitle('');
      setNewDesc('');
      fetchJobs(); // Refresh the list
    } catch (error) {
      console.error('Error posting job:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex-1 p-gutter overflow-y-auto bg-background w-full relative">
      <div className="max-w-max_width mx-auto w-full">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-xl gap-4">
          <div>
            <h2 className="font-display text-display text-on-surface">Job Openings</h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-1">Manage and track active recruitment campaigns.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-on-primary font-label-md text-label-md px-6 py-2.5 rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-soft"
          >
            <Plus size={20} />
            Post New Job
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-lg">
          <button className="bg-surface-container-lowest border border-outline-variant text-on-surface font-label-sm text-label-sm px-4 py-1.5 rounded-full hover:bg-surface-variant transition-colors flex items-center gap-1">
            All Roles <ChevronDown size={16} />
          </button>
          <button className="bg-surface-container-lowest border border-outline-variant text-on-surface font-label-sm text-label-sm px-4 py-1.5 rounded-full hover:bg-surface-variant transition-colors flex items-center gap-1">
            Status: Active <X size={16} />
          </button>
        </div>

        {/* Bento Grid of Jobs */}
        {isLoading ? (
          <div className="flex justify-center py-10">
            <span className="text-on-surface-variant">Loading jobs...</span>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-10 border-2 border-dashed border-outline-variant rounded-xl text-on-surface-variant">
            No job openings found. Click "Post New Job" to create one.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-md">
            {jobs.map((job) => (
              <div key={job.id} className="bg-surface-container-lowest rounded-[12px] border border-outline-variant p-lg shadow-soft flex flex-col hover:border-primary/50 transition-colors group relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-tertiary-container"></div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-h3 text-h3 text-on-surface">{job.title}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-1">ID: {job.id} • Full-time</p>
                  </div>
                  <span className="bg-tertiary-container/20 text-tertiary font-label-sm text-label-sm px-2.5 py-1 rounded-full border border-tertiary/20">Active</span>
                </div>
                
                <div className="flex flex-col gap-2 mb-6 pt-4 border-t border-outline-variant/30">
                  <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Required Skills</p>
                  <p className="font-body-md text-body-md text-on-surface line-clamp-2">
                    {job.extracted_skills || 'No specific skills detected.'}
                  </p>
                </div>
                
                <div className="mt-auto pt-2">
                  <button className="w-full bg-surface-container-lowest border border-outline-variant text-on-surface font-label-md text-label-md py-2 rounded-lg hover:bg-surface-variant transition-colors">
                    View Candidates
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Post Job Modal */}
      {isModalOpen && (
        <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-level-2 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-md border-b border-outline-variant">
              <h3 className="font-h3 text-h3 text-on-surface">Post New Job</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-on-surface-variant hover:text-on-surface">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handlePostJob} className="p-md flex-1 overflow-y-auto flex flex-col gap-md">
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1">Job Title</label>
                <input 
                  type="text" 
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2 border border-outline-variant rounded-lg bg-surface-container-lowest text-on-surface focus:ring-2 focus:ring-primary outline-none"
                  placeholder="e.g. Senior Frontend Engineer"
                />
              </div>
              
              <div className="flex-1 flex flex-col">
                <label className="block font-label-md text-label-md text-on-surface mb-1">Job Description</label>
                <textarea 
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full flex-1 min-h-[200px] p-2 border border-outline-variant rounded-lg bg-surface-container-lowest text-on-surface focus:ring-2 focus:ring-primary outline-none resize-none"
                  placeholder="Paste the full job description here..."
                ></textarea>
              </div>
            </form>
            
            <div className="p-md border-t border-outline-variant flex justify-end gap-3 bg-surface-container-low">
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 border border-outline-variant rounded-lg font-label-md text-label-md text-on-surface hover:bg-surface-variant transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handlePostJob}
                disabled={isSubmitting}
                className="px-6 py-2 bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:bg-surface-tint transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Analyzing...' : 'Post Job'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default JobOpeningsPage;
