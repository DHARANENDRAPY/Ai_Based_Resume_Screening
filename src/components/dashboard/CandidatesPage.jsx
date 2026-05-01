import React, { useState, useEffect } from 'react';
import { Download, UserPlus, Search, FilterX, MoreVertical, X, UploadCloud } from 'lucide-react';
import { api } from '../../services/api';
import { cn } from '../../utils/cn';

const CandidatesPage = ({ onSelectCandidate }) => {
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form State
  const [uploadName, setUploadName] = useState('');
  const [uploadEmail, setUploadEmail] = useState('');
  const [uploadJobId, setUploadJobId] = useState('');
  const [uploadFile, setUploadFile] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [candidatesData, jobsData] = await Promise.all([
        api.getCandidates(),
        api.getJobs()
      ]);
      setCandidates(candidatesData);
      setJobs(jobsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadFile || !uploadJobId) return;
    
    try {
      setIsSubmitting(true);
      await api.uploadResume(uploadFile, uploadJobId, uploadName, uploadEmail);
      setIsModalOpen(false);
      setUploadName('');
      setUploadEmail('');
      setUploadJobId('');
      setUploadFile(null);
      fetchData(); // Refresh list
    } catch (error) {
      console.error('Error uploading resume:', error);
      alert('Failed to upload resume. Make sure backend is running and the file is a PDF/DOCX.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper to format date
  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Helper to get initials
  const getInitials = (name) => {
    if (!name) return '??';
    const parts = name.split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  // Define status colors
  const statusColors = {
    'Pending': 'bg-yellow-100 text-yellow-800 border border-yellow-200',
    'Interviewing': 'bg-secondary-container text-on-secondary-container',
    'Offered': 'bg-primary-container text-on-primary-container',
    'Rejected': 'bg-red-100 text-red-800 border border-red-200',
    'rejection': 'bg-red-100 text-red-800 border border-red-200',
    'Selected': 'bg-green-100 text-green-800 border border-green-200',
    'selection': 'bg-green-100 text-green-800 border border-green-200',
  };

  return (
    <main className="flex-1 p-gutter max-w-max_width mx-auto w-full flex flex-col gap-lg bg-background overflow-y-auto relative">
      {/* Header Section */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="font-h1 text-h1 text-on-surface">Candidates</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">Manage and evaluate all applicants across open roles.</p>
        </div>
        <div className="flex gap-md">
          <button className="bg-surface-container-lowest border border-outline-variant text-on-surface font-label-md text-label-md px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-surface-container-low transition-colors shadow-sm">
            <Download size={20} />
            Export CSV
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary text-on-primary font-label-md text-label-md px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-surface-tint transition-colors shadow-sm"
          >
            <UserPlus size={20} />
            Add Candidate
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-level-1 p-md flex flex-wrap gap-md items-center justify-between">
        {/* Search */}
        <div className="flex-1 min-w-[250px] relative">
          <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            className="w-full pl-10 pr-4 py-2 bg-surface-container-lowest border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-on-surface-variant/60"
          />
        </div>

        <div className="flex flex-wrap gap-md items-center border-l border-surface-variant pl-md ml-auto">
          {/* Filter: Role */}
          <div className="flex items-center gap-sm">
            <label className="font-label-sm text-label-sm text-on-surface-variant">Role:</label>
            <select className="bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-1.5 font-body-md text-body-md text-on-surface focus:ring-2 focus:ring-primary outline-none pr-8">
              <option>All Roles</option>
              {jobs.map(job => (
                <option key={job.id} value={job.id}>{job.title}</option>
              ))}
            </select>
          </div>
          
          <button className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-surface-container-low text-on-surface-variant transition-colors" title="Clear Filters">
            <FilterX size={20} />
          </button>
        </div>
      </div>

      {/* Data Table Card */}
      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-level-1 overflow-hidden flex flex-col flex-1 min-h-[400px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-surface-variant">
              <tr>
                <th className="p-md font-label-sm text-label-sm text-on-surface-variant w-[25%]">Candidate</th>
                <th className="p-md font-label-sm text-label-sm text-on-surface-variant w-[25%]">Applied For</th>
                <th className="p-md font-label-sm text-label-sm text-on-surface-variant w-[15%]">Date Applied</th>
                <th className="p-md font-label-sm text-label-sm text-on-surface-variant w-[15%]">AI Match Score</th>
                <th className="p-md font-label-sm text-label-sm text-on-surface-variant w-[15%]">Status</th>
                <th className="p-md font-label-sm text-label-sm text-on-surface-variant w-[5%] text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-variant">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="p-xl text-center text-on-surface-variant">Loading candidates...</td>
                </tr>
              ) : candidates.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-xl text-center text-on-surface-variant">No candidates found. Click "Add Candidate" to upload a resume.</td>
                </tr>
              ) : (
                candidates.map((candidate) => (
                  <tr key={candidate.id} className="hover:bg-surface-bright transition-colors group cursor-pointer" onClick={() => onSelectCandidate && onSelectCandidate(candidate)}>
                    <td className="p-md align-middle">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center font-label-md text-label-md shrink-0">
                          {getInitials(candidate.name)}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-label-md text-label-md text-on-surface group-hover:text-primary transition-colors">{candidate.name}</span>
                          <span className="font-caption text-caption text-on-surface-variant">{candidate.email || 'No email provided'}</span>
                        </div>
                      </div>
                    </td>
                    {/* Assuming we mapped jobs locally or populated via backend. We don't have job title directly without join, so displaying ID for now if we didn't fetch it */}
                    <td className="p-md align-middle font-body-md text-body-md text-on-surface">
                      {jobs.find(j => j.id === candidate.job_id)?.title || `Job ID: ${candidate.job_id}`}
                    </td>
                    <td className="p-md align-middle font-body-md text-body-md text-on-surface-variant">
                      {formatDate(candidate.created_at)}
                    </td>
                    <td className="p-md align-middle">
                      <div className="flex items-center gap-2">
                        <span className={cn("font-label-md text-label-md", candidate.match_score >= 80 ? "text-tertiary" : "text-on-surface")}>
                          {candidate.match_score ? `${candidate.match_score}%` : 'N/A'}
                        </span>
                        {candidate.match_score && (
                          <div className="w-16 h-1.5 bg-surface-variant rounded-full overflow-hidden">
                            <div 
                              className={cn("h-full rounded-full", candidate.match_score >= 80 ? "bg-tertiary" : "bg-primary")} 
                              style={{ width: `${candidate.match_score}%` }}
                            ></div>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-md align-middle">
                      <span className={cn("inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold", statusColors[candidate.status] || statusColors['Pending'])}>
                        {candidate.status}
                      </span>
                    </td>
                    <td className="p-md align-middle text-right">
                      <button className="p-1 rounded hover:bg-surface-container-highest text-on-surface-variant transition-colors" onClick={(e) => e.stopPropagation()}>
                        <MoreVertical size={20} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-md border-t border-surface-variant flex items-center justify-between bg-surface-container-lowest mt-auto">
          <span className="font-body-md text-body-md text-on-surface-variant">Showing {candidates.length} candidates</span>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 border border-outline-variant rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-low transition-colors disabled:opacity-50" disabled>
              Previous
            </button>
            <button className="px-3 py-1.5 border border-outline-variant rounded-lg text-on-surface font-label-md text-label-md hover:bg-surface-container-low transition-colors">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Add Candidate Modal */}
      {isModalOpen && (
        <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-level-2 w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-md border-b border-outline-variant">
              <h3 className="font-h3 text-h3 text-on-surface">Upload Resume</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-on-surface-variant hover:text-on-surface">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleUploadSubmit} className="p-md flex flex-col gap-md">
              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1">Target Role</label>
                <select 
                  required
                  value={uploadJobId}
                  onChange={(e) => setUploadJobId(e.target.value)}
                  className="w-full p-2 border border-outline-variant rounded-lg bg-surface-container-lowest text-on-surface focus:ring-2 focus:ring-primary outline-none"
                >
                  <option value="" disabled>Select a Job Opening</option>
                  {jobs.map(job => (
                    <option key={job.id} value={job.id}>{job.title}</option>
                  ))}
                </select>
                {jobs.length === 0 && <p className="text-error text-xs mt-1">You must create a Job Opening first.</p>}
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1">Candidate Name</label>
                <input 
                  type="text" 
                  required
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  className="w-full p-2 border border-outline-variant rounded-lg bg-surface-container-lowest text-on-surface focus:ring-2 focus:ring-primary outline-none"
                  placeholder="e.g. Alice Smith"
                />
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1">Candidate Email (Optional)</label>
                <input 
                  type="email" 
                  value={uploadEmail}
                  onChange={(e) => setUploadEmail(e.target.value)}
                  className="w-full p-2 border border-outline-variant rounded-lg bg-surface-container-lowest text-on-surface focus:ring-2 focus:ring-primary outline-none"
                  placeholder="e.g. alice@example.com"
                />
              </div>

              <div>
                <label className="block font-label-md text-label-md text-on-surface mb-1">Resume Document (PDF/DOCX)</label>
                <div className="border-2 border-dashed border-outline-variant rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-surface-container-low transition-colors">
                  <UploadCloud size={32} className="text-on-surface-variant mb-2" />
                  <input 
                    type="file" 
                    required
                    accept=".pdf,.docx"
                    onChange={(e) => setUploadFile(e.target.files[0])}
                    className="text-sm text-on-surface-variant file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                  />
                </div>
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
                onClick={handleUploadSubmit}
                disabled={isSubmitting || jobs.length === 0}
                className="px-6 py-2 bg-primary text-on-primary rounded-lg font-label-md text-label-md hover:bg-surface-tint transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Processing AI Match...' : 'Upload & Score'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default CandidatesPage;
