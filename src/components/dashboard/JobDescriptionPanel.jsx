import React, { useState, useRef } from 'react';
import { BrainCircuit } from 'lucide-react';
import { api } from '../../services/api';

const JobDescriptionPanel = ({ onJobAnalyzed }) => {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [extractedJob, setExtractedJob] = useState(null);

  const handleAnalyze = async () => {
    if (!title.trim() || !text.trim()) {
      alert('Please enter both a Job Title and a Job Description.');
      return;
    }
    setIsAnalyzing(true);
    try {
      const result = await api.postJob(title, text);
      const job = result.job;
      setExtractedJob(job);
      if (onJobAnalyzed) onJobAnalyzed(job);
    } catch (err) {
      alert('Failed to analyze JD. Make sure the backend is running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Parse comma-separated skills into array
  const skillsArray = extractedJob?.extracted_skills
    ? extractedJob.extracted_skills.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  return (
    <>
      <div className="bg-surface-container-lowest rounded-xl p-lg ambient-shadow border border-surface-variant">
        <div className="border-b border-surface-variant pb-sm mb-md flex justify-between items-center">
          <h2 className="font-h3 text-h3 text-on-surface">Job Description</h2>
        </div>

        <div className="mb-sm">
          <label className="block font-label-sm text-label-sm text-on-surface-variant mb-xs">Job Title</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Senior Frontend Developer"
            className="w-full rounded-lg border border-surface-variant p-sm font-body-md text-body-md text-on-surface bg-surface-bright focus:border-primary focus:ring-2 focus:ring-primary-fixed outline-none"
          />
        </div>

        <div className="mb-md">
          <label className="block font-label-sm text-label-sm text-on-surface-variant mb-xs">Role Details</label>
          <textarea
            className="w-full h-28 rounded-lg border border-surface-variant p-sm font-body-md text-body-md text-on-surface bg-surface-bright focus:border-primary focus:ring-2 focus:ring-primary-fixed outline-none resize-none"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Paste full job description here..."
          />
        </div>

        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          className="w-full bg-primary hover:bg-surface-tint text-on-primary font-label-md text-label-md py-sm px-md rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
        >
          <BrainCircuit size={18} className={isAnalyzing ? 'animate-pulse' : ''} />
          {isAnalyzing ? 'Analyzing...' : 'Analyze JD'}
        </button>
      </div>

      {extractedJob && (
        <div className="bg-surface-container-lowest rounded-xl p-lg ambient-shadow border border-surface-variant animate-in fade-in slide-in-from-bottom-2 duration-500">
          <div className="border-b border-surface-variant pb-sm mb-md">
            <h2 className="font-h3 text-h3 text-on-surface">Extracted Info</h2>
          </div>
          <div className="flex flex-col gap-sm">
            <div>
              <h4 className="font-label-sm text-label-sm text-on-surface-variant mb-xs">Role</h4>
              <p className="font-body-md text-body-md text-on-surface bg-surface-container-low p-xs rounded">{extractedJob.title}</p>
            </div>
            {skillsArray.length > 0 && (
              <div>
                <h4 className="font-label-sm text-label-sm text-on-surface-variant mb-xs">Key Skills</h4>
                <div className="flex flex-wrap gap-xs">
                  {skillsArray.slice(0, 8).map((skill, i) => (
                    <span key={i} className="bg-secondary-fixed text-on-secondary-fixed font-caption text-caption px-2 py-1 rounded-full">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div>
              <h4 className="font-label-sm text-label-sm text-on-surface-variant mb-xs">Job ID</h4>
              <p className="font-body-md text-body-md text-on-surface">#{extractedJob.id}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default JobDescriptionPanel;
