import React from 'react';
import { Bell, HelpCircle } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="bg-surface-container-lowest font-body-md text-sm antialiased w-full top-0 border-b border-surface-variant shadow-sm z-50">
      <div className="flex justify-between items-center h-16 px-6 w-full max-w-max_width mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-tight text-on-surface">HireAI</span>
        </div>
        <div className="hidden md:flex items-center gap-6">
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <button 
              onClick={() => alert("You have no new notifications.")}
              className="p-2 text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors rounded-full cursor-pointer active:opacity-80"
              title="Notifications"
            >
              <Bell size={20} />
            </button>
            <button 
              onClick={() => alert("Help Center coming soon!")}
              className="p-2 text-on-surface-variant hover:bg-surface-container-low hover:tertiary transition-colors rounded-full cursor-pointer active:opacity-80"
              title="Help & Support"
            >
              <HelpCircle size={20} />
            </button>
          </div>
          <div className="flex items-center gap-3 pl-4 border-l border-surface-variant cursor-pointer active:opacity-80">
            <div className="text-right hidden sm:block">
              <div className="font-label-md text-on-surface">HR Admin</div>
            </div>
            <img 
              alt="HR Admin Profile" 
              className="h-8 w-8 rounded-full border border-surface-variant" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuD3u4VmJXMbXY_SWsNxKLiO-J-I6jGv5Ex8DUXS0hhL59n7jHvmNsGxXpLdGj_vEd-Bt04byMa3j3cutim-IEETpMuU0yCe43ym6bbADWOdadPqLZpKtCi8eN9FIzTE3skHSTJ1gkIkNVt4u8eubMIVSDVv3VyrakWU-h8MkObgr7vqMfcDsuhyg9Ks9Uf4MjGTZr8Od_Ij2zc_34xwkZS33kLiqhMliHc-CXcDpCEHu7rc5hdbw79Nxnx3OVlocUJCd7D9HJZansq0"
            />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
