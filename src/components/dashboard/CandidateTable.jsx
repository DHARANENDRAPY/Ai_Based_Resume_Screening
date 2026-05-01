import React from 'react';
import { cn } from '../../utils/cn';

const statusConfig = {
  'Selected':     'bg-green-100 text-green-800 border border-green-200',
  'selection':    'bg-green-100 text-green-800 border border-green-200',
  'Pending':      'bg-yellow-100 text-yellow-800 border border-yellow-200',
  'Rejected':     'bg-red-100 text-red-800 border border-red-200',
  'rejection':    'bg-red-100 text-red-800 border border-red-200',
  'Interviewing': 'bg-secondary-container text-on-secondary-container',
  'Offered':      'bg-primary-container text-on-primary-container',
};

const CandidateTable = ({ candidates, selectedId, onSelect }) => {
  return (
    <div className="bg-surface-container-lowest rounded-xl ambient-shadow border border-surface-variant overflow-hidden flex flex-col min-h-0">
      <div className="p-md border-b border-surface-variant bg-surface-bright flex justify-between items-center">
        <h2 className="font-h3 text-h3 text-on-surface">Candidate Results</h2>
        <span className="text-xs font-medium text-on-surface-variant bg-surface-container-low px-2 py-1 rounded-full">
          {candidates.length} total
        </span>
      </div>

      <div className="overflow-auto flex-1">
        {candidates.length === 0 ? (
          <div className="p-lg text-center text-on-surface-variant font-body-md text-body-md">
            Upload resumes to see results here.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-surface-variant">
              <tr>
                <th className="p-sm font-label-sm text-label-sm text-on-surface-variant">Name</th>
                <th className="p-sm font-label-sm text-label-sm text-on-surface-variant">Score</th>
                <th className="p-sm font-label-sm text-label-sm text-on-surface-variant">Rank</th>
                <th className="p-sm font-label-sm text-label-sm text-on-surface-variant">Status</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((candidate, index) => {
                const isSelected = selectedId === candidate.id;
                const score = candidate.match_score ?? candidate.score ?? 0;
                return (
                  <tr
                    key={candidate.id}
                    onClick={() => onSelect(candidate)}
                    className={cn(
                      'border-b border-surface-container hover:bg-surface-bright transition-colors cursor-pointer',
                      isSelected ? 'bg-primary-fixed/10' : ''
                    )}
                  >
                    <td className={cn('p-sm font-body-md text-body-md text-on-surface', isSelected ? 'font-medium' : '')}>
                      {candidate.name}
                    </td>
                    <td className="p-sm font-body-md text-body-md text-on-surface">
                      {score}/100
                    </td>
                    <td className="p-sm font-body-md text-body-md text-on-surface">
                      #{index + 1}
                    </td>
                    <td className="p-sm">
                      <span className={cn(
                        'font-caption text-caption px-2 py-1 rounded-full',
                        statusConfig[candidate.status] || statusConfig['Pending']
                      )}>
                        {candidate.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default CandidateTable;
