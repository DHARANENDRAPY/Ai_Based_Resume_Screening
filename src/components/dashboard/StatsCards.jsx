import React from 'react';
import { Users, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

const StatsCards = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-md mb-gutter">
      <div className="bg-surface-container-lowest rounded-xl p-lg ambient-shadow border border-surface-variant flex items-center justify-between">
        <div>
          <p className="font-label-md text-label-md text-on-surface-variant mb-xs">Total Candidates</p>
          <p className="font-display text-display text-on-surface">{stats.total}</p>
        </div>
        <div className="h-12 w-12 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
          <Users size={24} />
        </div>
      </div>
      <div className="bg-surface-container-lowest rounded-xl p-lg ambient-shadow border border-surface-variant flex items-center justify-between">
        <div>
          <p className="font-label-md text-label-md text-on-surface-variant mb-xs">Selected</p>
          <p className="font-display text-display text-on-surface">{stats.selected}</p>
        </div>
        <div className="h-12 w-12 rounded-full bg-tertiary-container/20 flex items-center justify-center text-tertiary">
          <CheckCircle2 size={24} />
        </div>
      </div>
      <div className="bg-surface-container-lowest rounded-xl p-lg ambient-shadow border border-surface-variant flex items-center justify-between">
        <div>
          <p className="font-label-md text-label-md text-on-surface-variant mb-xs">Rejected</p>
          <p className="font-display text-display text-on-surface">{stats.rejected}</p>
        </div>
        <div className="h-12 w-12 rounded-full bg-error-container flex items-center justify-center text-error">
          <XCircle size={24} />
        </div>
      </div>
    </div>
  );
};

export default StatsCards;
