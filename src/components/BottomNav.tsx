import React from 'react';
import { Home, Gift, ArrowDownCircle, Users, User, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, setDepositModalOpen, currentUser } = useApp();

  const navItems = [
    { id: 'home' as const, label: 'Home', icon: Home },
    { id: 'promo' as const, label: 'Promotions', icon: Gift },
    { id: 'deposit' as const, label: 'Deposit', icon: ArrowDownCircle, highlight: true },
    { id: 'agent' as const, label: 'Agent', icon: Users },
    { id: 'mine' as const, label: 'Mine', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#12141a]/95 backdrop-blur-md border-t border-slate-800 shadow-2xl py-1.5 px-3">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          if (item.id === 'deposit') {
            return (
              <button
                key={item.id}
                onClick={() => setDepositModalOpen(true)}
                className="flex flex-col items-center -mt-5 cursor-pointer group"
                id="bottom-nav-deposit"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-950/60 ring-4 ring-[#12141a] transform group-hover:scale-110 transition-transform">
                  <ArrowDownCircle className="w-6 h-6 text-slate-950" />
                </div>
                <span className="text-[10px] font-black text-emerald-400 mt-0.5">Deposit</span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
                isActive ? 'text-cyan-400 font-extrabold' : 'text-slate-500 hover:text-slate-300'
              }`}
              id={`bottom-nav-${item.id}`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
              <span className="text-[10px] font-medium mt-0.5">{item.label}</span>
            </button>
          );
        })}

        {/* Quick Admin Navigation Button for Admin users */}
        {currentUser?.role === 'admin' && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex flex-col items-center py-1 px-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'admin' ? 'text-amber-400 font-extrabold' : 'text-amber-500/70 hover:text-amber-400'
            }`}
            id="bottom-nav-admin"
          >
            <ShieldAlert className="w-5 h-5 text-amber-400 animate-pulse" />
            <span className="text-[10px] font-bold text-amber-400">Admin</span>
          </button>
        )}
      </div>
    </nav>
  );
};
