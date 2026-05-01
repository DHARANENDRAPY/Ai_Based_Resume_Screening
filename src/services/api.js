const API_BASE_URL = 'http://localhost:5000/api';

export const api = {
  // --- Job Descriptions ---
  
  // Fetch all jobs
  getJobs: async () => {
    const response = await fetch(`${API_BASE_URL}/jd/`);
    if (!response.ok) throw new Error('Failed to fetch jobs');
    return response.json();
  },

  // Create a new job
  postJob: async (title, text) => {
    const response = await fetch(`${API_BASE_URL}/jd/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, text })
    });
    if (!response.ok) throw new Error('Failed to post job');
    return response.json();
  },

  // --- Candidates ---

  // Fetch all candidates (optionally filter by job_id or batch_id)
  getCandidates: async (jobId = null, batchId = null) => {
    let url = `${API_BASE_URL}/candidates/`;
    const params = new URLSearchParams();
    if (jobId) params.append('job_id', jobId);
    if (batchId) params.append('batch_id', batchId);
    if (params.toString()) url += `?${params.toString()}`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch candidates');
    return response.json();
  },

  // Get single candidate
  getCandidate: async (candidateId) => {
    const response = await fetch(`${API_BASE_URL}/candidates/${candidateId}`);
    if (!response.ok) throw new Error('Failed to fetch candidate');
    return response.json();
  },

  // Get aggregate stats
  getStats: async () => {
    const response = await fetch(`${API_BASE_URL}/candidates/stats`);
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },

  // Upload Resume
  uploadResume: async (file, jobId, name, email, batchId = '') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('job_id', jobId);
    formData.append('name', name);
    formData.append('email', email);
    if (batchId) formData.append('batch_id', batchId);

    const response = await fetch(`${API_BASE_URL}/resume/upload`, {
      method: 'POST',
      body: formData // Note: Content-Type is set automatically by fetch when using FormData
    });
    if (!response.ok) throw new Error('Failed to upload resume');
    return response.json();
  },

  // --- Feedback & Email ---

  generateFeedback: async (candidateId, status) => {
    const response = await fetch(`${API_BASE_URL}/feedback/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidate_id: candidateId, status })
    });
    if (!response.ok) throw new Error('Failed to generate feedback');
    return response.json();
  },

  sendEmail: async (email, subject, body) => {
    const response = await fetch(`${API_BASE_URL}/email/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, subject, body })
    });
    if (!response.ok) {
      // Parse the real error from the backend and surface it
      const errData = await response.json().catch(() => ({}));
      const err = new Error(errData.error || 'Failed to send email');
      err.response = { data: errData };
      throw err;
    }
    return response.json();
  }
};
