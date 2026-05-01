import React from 'react';
import { LayoutDashboard, Briefcase, Users, BrainCircuit, Settings } from 'lucide-react';
import { cn } from '../../utils/cn';

const NavItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 active:scale-[0.98] duration-150 transition-all text-sm font-medium",
      active 
        ? "text-primary bg-primary-fixed/20 border-l-4 border-primary rounded-r-lg" 
        : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded-lg"
    )}
  >
    <Icon size={20} />
    <span>{label}</span>
  </button>
);

const Sidebar = ({ activeView, onViewChange }) => {
  return (
    <aside className="hidden lg:flex flex-col bg-surface-container-lowest font-body-md w-64 border-r border-surface-variant h-[calc(100vh-64px)] sticky top-16 shrink-0 py-4">
      <nav className="flex flex-col gap-1 w-full px-2">
        <NavItem icon={LayoutDashboard} label="Dashboard" active={activeView === 'Dashboard'} onClick={() => onViewChange('Dashboard')} />
        <NavItem icon={Briefcase} label="Job Openings" active={activeView === 'Job Openings'} onClick={() => onViewChange('Job Openings')} />
        <NavItem icon={Users} label="Candidates" active={activeView === 'Candidates'} onClick={() => onViewChange('Candidates')} />
        <NavItem icon={BrainCircuit} label="AI Analytics" active={activeView === 'AI Analytics'} onClick={() => onViewChange('AI Analytics')} />
      </nav>
      
      <nav className="flex flex-col gap-1 w-full px-2 mt-auto">
        <NavItem icon={Settings} label="Settings" active={activeView === 'Settings'} onClick={() => onViewChange('Settings')} />
      </nav>
    </aside>
  );
};

export default Sidebar;
