import React from 'react';
import { User } from 'lucide-react';
import { cn } from '../../utils/cn';

const CandidateDetails = ({ candidate }) => {
  if (!candidate) {
    return (
      <div className="bg-surface-container-lowest rounded-xl p-lg elevated-shadow border border-surface-variant flex flex-col items-center justify-center text-center text-on-surface-variant h-full">
        <User size={48} className="mb-4 opacity-50" />
        <p className="font-body-md text-body-md">Select a candidate from the table to view their detailed analysis.</p>
      </div>
    );
  }

  return (
    <div className="bg-surface-container-lowest rounded-xl p-lg elevated-shadow border border-primary/20 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="border-b border-surface-variant pb-sm mb-md flex justify-between items-start">
        <div>
          <h2 className="font-h3 text-h3 text-on-surface">{candidate.name}</h2>
          <p className="font-caption text-caption text-on-surface-variant">{candidate.email || 'No email provided'}</p>
        </div>
        <span className={cn(
          "font-label-sm text-label-sm px-2 py-1 rounded",
          (candidate.match_score ?? 0) >= 80
            ? "bg-tertiary-container text-on-tertiary-container"
            : "bg-primary-container text-on-primary-container"
        )}>
          Score: {candidate.match_score ? `${candidate.match_score}%` : 'N/A'}
        </span>
      </div>

      {/* AI Match Score Bar */}
      <div className="mb-md flex flex-col gap-2">
        <div>
          <div className="flex justify-between font-caption text-caption text-on-surface-variant mb-1">
            <span>AI Match Score</span>
            <span>{candidate.match_score ?? 0}%</span>
          </div>
          <div className="w-full bg-surface-variant rounded-full h-1.5">
            <div
              className={cn(
                "h-1.5 rounded-full transition-all duration-1000",
                (candidate.match_score ?? 0) >= 80 ? "bg-tertiary" : "bg-primary"
              )}
              style={{ width: `${candidate.match_score ?? 0}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="mb-md">
        <p className="font-label-sm text-label-sm text-on-surface-variant mb-1">Status</p>
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-secondary-container text-on-secondary-container">
          {candidate.status}
        </span>
      </div>

      {/* Extracted Skills */}
      {candidate.extracted_skills && (
        <div className="border-t border-surface-variant pt-md">
          <h4 className="font-label-sm text-label-sm text-on-surface-variant mb-sm">Skills Detected from Resume</h4>
          <p className="font-body-md text-body-md text-on-surface bg-surface-container-low p-sm rounded-lg text-sm">
            {candidate.extracted_skills}
          </p>
        </div>
      )}
    </div>
  );
};

export default CandidateDetails;
