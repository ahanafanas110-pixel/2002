import React from 'react';
import { Shield, Wallet, ArrowDownCircle, ArrowUpCircle, Bell, User, LogOut, ShieldAlert, Zap, Headphones } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Currency } from '../types';

export const Header: React.FC = () => {
  const {
    currentUser,
    selectedCurrency,
    setCurrency,
    setDepositModalOpen,
    setWithdrawModalOpen,
    setAuthModalOpen,
    setSupportModalOpen,
    logout,
    setActiveTab,
    activeTab
  } = useApp();

  const currencies: Currency[] = ['BDT', 'INR', 'PKR', 'USD'];
  const currencySigns: Record<Currency, string> = {
    BDT: '৳',
    INR: '₹',
    PKR: '₨',
    USD: '$'
  };

  return (
    <header className="sticky top-0 z-40 bg-[#14161c]/95 backdrop-blur-md border-b border-slate-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <div 
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2 cursor-pointer group"
          id="header-brand-logo"
        >
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-slate-200 via-slate-400 to-slate-700 p-0.5 shadow-neon-silver group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#111317] rounded-[10px] flex items-center justify-center">
              <Shield className="w-6 h-6 text-slate-200 fill-slate-300/20" />
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400 absolute top-1 right-1 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="font-extrabold text-xl tracking-tight text-silver-gradient drop-shadow-sm">
                SILVERS<span className="text-cyan-400 font-black ml-1">BET</span>
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase -mt-1 hidden sm:block">
              Sports &amp; Luxury Casino
            </p>
          </div>
        </div>

        {/* Currency & Balance Bar */}
        {currentUser ? (
          <div className="flex items-center gap-2">
            {/* Currency Selector */}
            <select
              value={selectedCurrency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
              className="bg-slate-900 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold px-2 py-1.5 focus:outline-none focus:border-cyan-500 cursor-pointer"
              id="header-currency-select"
            >
              {currencies.map(c => (
                <option key={c} value={c}>{c} ({currencySigns[c]})</option>
              ))}
            </select>

            {/* Wallet Balance Display */}
            <div className="bg-slate-900/90 border border-slate-700/80 hover:border-slate-500 transition-colors rounded-xl px-3 py-1 flex items-center gap-2 shadow-inner">
              <Wallet className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-medium leading-none">Wallet</span>
                <span className="text-sm font-bold text-slate-100 leading-tight">
                  {currencySigns[selectedCurrency]} {currentUser.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Deposit & Withdraw Quick Buttons */}
            <button
              onClick={() => setDepositModalOpen(true)}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs px-3 py-2 rounded-xl flex items-center gap-1 shadow-md shadow-emerald-950/40 transition-all hover:scale-105"
              id="header-deposit-btn"
            >
              <ArrowDownCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Deposit</span>
            </button>

            <button
              onClick={() => setWithdrawModalOpen(true)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-3 py-2 rounded-xl flex items-center gap-1 border border-slate-700 transition-all"
              id="header-withdraw-btn"
            >
              <ArrowUpCircle className="w-4 h-4 text-slate-300" />
              <span className="hidden sm:inline">Withdraw</span>
            </button>
          </div>
        ) : null}

        {/* Right Actions / Profile / Admin Access */}
        <div className="flex items-center gap-2">
          {/* Customer Support Icon Button */}
          <button
            onClick={() => setSupportModalOpen(true)}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 transition-colors border border-slate-700/80 relative"
            title="Live Support"
            id="header-support-btn"
          >
            <Headphones className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping absolute top-1 right-1" />
          </button>
          {currentUser ? (
            <div className="flex items-center gap-2">
              {/* Admin Button Badge if admin */}
              {currentUser.role === 'admin' && (
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-md ${
                    activeTab === 'admin'
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 ring-2 ring-amber-300'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                  }`}
                  id="header-admin-portal-btn"
                >
                  <ShieldAlert className="w-4 h-4 animate-bounce" />
                  <span>Admin Panel</span>
                </button>
              )}

              {/* User Profile avatar */}
              <div 
                onClick={() => setActiveTab('mine')}
                className="flex items-center gap-2 bg-slate-900/80 p-1 pr-2.5 rounded-xl border border-slate-800 hover:border-slate-700 cursor-pointer"
                id="header-user-avatar"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-black shadow-md">
                  <User className="w-4 h-4" />
                </div>
                <div className="hidden md:flex flex-col">
                  <span className="text-xs font-semibold text-slate-200 leading-tight max-w-[100px] truncate">
                    {currentUser.username}
                  </span>
                  <span className="text-[10px] text-cyan-400 font-bold">
                    VIP {currentUser.vipLevel}
                  </span>
                </div>
              </div>

              {/* Logout button */}
              <button
                onClick={logout}
                title="Logout"
                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                id="header-logout-btn"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAuthModalOpen(true)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-3.5 py-2 rounded-xl border border-slate-700 transition-all"
                id="header-login-btn"
              >
                Login
              </button>
              <button
                onClick={() => setAuthModalOpen(true)}
                className="bg-gradient-to-r from-slate-200 via-slate-300 to-slate-400 hover:from-white hover:to-slate-300 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-xl shadow-md transition-all hover:scale-105"
                id="header-register-btn"
              >
                Register
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
