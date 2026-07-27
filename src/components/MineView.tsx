import React from 'react';
import { User, Wallet, Shield, Trophy, ArrowDownCircle, ArrowUpCircle, History, AlertCircle, Share2, Award, Headset, LogIn, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const MineView: React.FC = () => {
  const {
    currentUser,
    selectedCurrency,
    setDepositModalOpen,
    setWithdrawModalOpen,
    setAuthModalOpen,
    deposits,
    withdrawals,
    betHistory
  } = useApp();

  const currencySign = selectedCurrency === 'BDT' ? '৳' : selectedCurrency === 'INR' ? '₹' : selectedCurrency === 'PKR' ? '₨' : '$';

  // If not logged in, render guest dashboard view
  const displayUser = currentUser || {
    id: 'GUEST-ACCOUNT',
    username: 'Guest Visitor',
    phone: 'Not logged in',
    balance: 0,
    vipLevel: 1,
    role: 'user' as const,
    isBanned: false,
    totalDeposited: 0,
    totalWithdrawn: 0,
    totalBets: 0,
    totalWon: 0,
    createdAt: new Date().toISOString().split('T')[0],
    referredCount: 0,
    bonus500Claimed: false
  };

  const handleGuestAction = (action: () => void) => {
    if (!currentUser) {
      setAuthModalOpen(true);
    } else {
      action();
    }
  };

  // Filter user's specific deposits
  const myDeposits = currentUser ? deposits.filter(d => d.userId === currentUser.id) : [];

  return (
    <div className="max-w-4xl mx-auto py-6 px-3 sm:px-6 space-y-6" id="mine-view-root">
      {!currentUser && (
        <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-cyan-950 border border-amber-500/50 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-500/20 text-amber-300 rounded-xl border border-amber-500/40 shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-100">Guest Preview Mode Active</h3>
              <p className="text-xs text-slate-300">
                গেম খেলতে বা ক্যাশ ডিপোজিট/উইথড্র করতে অনুগ্রহ করে অ্যাকাউন্ট লগইন করুন অথবা ফ্রি সাইনআপ করুন।
              </p>
            </div>
          </div>
          <button
            onClick={() => setAuthModalOpen(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs rounded-xl shadow-lg flex items-center gap-2 shrink-0 transition-transform hover:scale-105 cursor-pointer"
            id="guest-login-btn"
          >
            <LogIn className="w-4 h-4" />
            <span>LOGIN / REGISTER</span>
          </button>
        </div>
      )}

      {/* Account Status Card */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/80 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
        {currentUser?.isBanned && (
          <div className="bg-rose-900/90 border border-rose-500 p-3 rounded-xl mb-4 text-xs font-bold text-rose-100 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <span>
              Your account ID ({currentUser.id}) has been BANNED by Admin Risk Control. Reason: {currentUser.banReason || 'Policy Violation'}
            </span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-black ring-2 ring-cyan-400 shadow-lg">
              <User className="w-9 h-9" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-100">{displayUser.username}</h2>
                <span className="bg-cyan-500/20 text-cyan-300 font-extrabold text-[10px] px-2 py-0.5 rounded border border-cyan-500/40">
                  VIP {displayUser.vipLevel}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                ID: <span className="text-cyan-400 font-bold">{displayUser.id}</span> | Phone: {displayUser.phone}
              </p>
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 w-full sm:w-auto text-right">
            <div className="text-xs text-slate-400 font-medium">Main Wallet Balance</div>
            <div className="text-2xl font-black text-emerald-400">
              {currencySign}{displayUser.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5">
          <button
            onClick={() => handleGuestAction(() => setDepositModalOpen(true))}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs py-2.5 rounded-xl shadow flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowDownCircle className="w-4 h-4" />
            <span>Deposit Cash In</span>
          </button>

          <button
            onClick={() => handleGuestAction(() => setWithdrawModalOpen(true))}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs py-2.5 rounded-xl shadow flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowUpCircle className="w-4 h-4" />
            <span>Withdraw Cash Out</span>
          </button>

          <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Total Deposited:</span>
            <span className="font-extrabold text-emerald-400">{currencySign}{displayUser.totalDeposited}</span>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-2 rounded-xl flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Total Withdrawn:</span>
            <span className="font-extrabold text-cyan-400">{currencySign}{displayUser.totalWithdrawn}</span>
          </div>
        </div>
      </div>

      {/* Deposit History for Current User */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
        <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          <History className="w-4 h-4 text-cyan-400" />
          <span>My Recent Deposit History</span>
        </h3>

        <div className="divide-y divide-slate-800/80">
          {!currentUser ? (
            <div className="p-4 text-center text-xs text-slate-500 space-y-2">
              <p>Sign in to view your real-time deposit history and status.</p>
              <button
                onClick={() => setAuthModalOpen(true)}
                className="text-cyan-400 hover:underline font-bold text-xs"
              >
                Click here to Login / Register
              </button>
            </div>
          ) : myDeposits.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">No deposit transactions yet.</p>
          ) : (
            myDeposits.map((dep) => (
              <div key={dep.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-200 flex items-center gap-1.5">
                    <span>{dep.method}</span>
                    <span className="font-mono text-[10px] text-cyan-400 bg-slate-950 px-1.5 py-0.5 rounded">
                      TxID: {dep.trxId}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{dep.createdAt}</div>
                  {dep.adminNote && (
                    <div className="text-[10px] text-rose-400 font-bold mt-1">
                      Note: {dep.adminNote}
                    </div>
                  )}
                </div>

                <div className="text-right">
                  <div className="font-black text-emerald-400">
                    +{currencySign}{dep.amount.toLocaleString()}
                  </div>
                  <span
                    className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                      dep.status === 'approved'
                        ? 'bg-emerald-950 text-emerald-300'
                        : dep.status === 'pending'
                        ? 'bg-amber-950 text-amber-300'
                        : 'bg-rose-950 text-rose-300'
                    }`}
                  >
                    {dep.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Referral Agent Invite Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-black text-slate-200">Invite Friends &amp; Earn 10% Commission</h4>
            <p className="text-[10px] text-slate-400">
              Your referral code: <strong className="text-cyan-300">{displayUser.id}</strong>
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            if (!currentUser) setAuthModalOpen(true);
            else alert(`Copied referral link: ${window.location.origin}?ref=${currentUser.id}`);
          }}
          className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs px-3 py-2 rounded-xl shrink-0"
        >
          {currentUser ? 'Copy Link' : 'Login to Invite'}
        </button>
      </div>
    </div>
  );
};
