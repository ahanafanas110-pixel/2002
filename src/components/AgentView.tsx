import React, { useState } from 'react';
import { Users, Share2, Copy, CheckCircle2, Gift, DollarSign, ExternalLink, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AgentView: React.FC = () => {
  const { currentUser, users, selectedCurrency } = useApp();
  const [copied, setCopied] = useState(false);

  const currencySign = selectedCurrency === 'BDT' ? '৳' : selectedCurrency === 'INR' ? '₹' : selectedCurrency === 'PKR' ? '₨' : '$';

  // Individual referral link
  const referralCode = currentUser?.id || 'USER-1002';
  const referralUrl = `${window.location.origin}?ref=${referralCode}`;

  // Users referred by current user
  const myReferredMembers = users.filter(u => u.referredBy === currentUser?.id || u.referredBy === currentUser?.username);

  const totalReferredDeposits = myReferredMembers.reduce((sum, u) => sum + (u.totalDeposited || 0), 0);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Check ৳500 bonus criteria
  const hasTwoInvites = myReferredMembers.length >= 2;
  const hasBoundWallet = !!currentUser?.boundWallet;
  const bonusEarned = currentUser?.hasReceivedShareBonus || (hasTwoInvites && hasBoundWallet);

  return (
    <div className="max-w-4xl mx-auto py-6 px-3 sm:px-6 space-y-6" id="agent-view-root">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border border-indigo-500/30 p-6 rounded-2xl shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-[10px] font-extrabold border border-amber-500/30">
              <Gift className="w-3.5 h-3.5" />
              <span>৳500 INVITE &amp; EARN BONUS PROGRAM</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-100">
              INVITE FRIENDS &amp; GET ৳500 CASH BONUS
            </h1>
            <p className="text-xs text-slate-300 max-w-lg">
              Share your individual referral link. When 2 friends register using your link AND you bind your withdrawal wallet, you unlock a <strong>৳500 Instant Bonus</strong>!
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center min-w-[160px] shrink-0">
            <div className="text-[10px] text-slate-400 font-bold uppercase">Bonus Status</div>
            <div className="text-lg font-black mt-1">
              {bonusEarned ? (
                <span className="text-emerald-400 flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> ৳500 Unlocked
                </span>
              ) : (
                <span className="text-amber-400">
                  {myReferredMembers.length}/2 Invites
                </span>
              )}
            </div>
            <div className="text-[9px] text-slate-500 mt-1">
              {hasBoundWallet ? 'Wallet Bound ✓' : 'Wallet Not Bound ✗'}
            </div>
          </div>
        </div>

        {/* Individual Referral Link Box */}
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
          <label className="block text-xs font-extrabold text-amber-400 flex items-center justify-between">
            <span>YOUR UNIQUE REFERRAL LINK (শেয়ার করার লিংক):</span>
            <span className="text-[10px] text-cyan-400 font-mono">Code: {referralCode}</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={referralUrl}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 select-all focus:outline-none"
              id="my-referral-link-input"
            />
            <button
              onClick={handleCopyLink}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-4 py-2 rounded-xl shadow-lg flex items-center gap-1.5 shrink-0 transition-transform hover:scale-105 cursor-pointer"
              id="copy-referral-link-btn"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-slate-950" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'COPIED!' : 'COPY LINK'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Referral Dashboard Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center">
          <Users className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
          <div className="text-xl font-black text-slate-100">{myReferredMembers.length}</div>
          <div className="text-xs font-bold text-slate-300 mt-0.5">Total Members Joined</div>
          <div className="text-[9px] text-slate-500">Registered via your link</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center">
          <DollarSign className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
          <div className="text-xl font-black text-emerald-400">{currencySign}{totalReferredDeposits.toLocaleString()}</div>
          <div className="text-xs font-bold text-slate-300 mt-0.5">Their Total Deposits</div>
          <div className="text-[9px] text-slate-500">Cumulative deposit volume</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-center col-span-2 sm:col-span-1">
          <Gift className="w-5 h-5 text-amber-400 mx-auto mb-1" />
          <div className="text-xl font-black text-amber-400">
            {bonusEarned ? '৳500 Claimed' : '৳0 / ৳500'}
          </div>
          <div className="text-xs font-bold text-slate-300 mt-0.5">Share Bonus</div>
          <div className="text-[9px] text-slate-500">Unlocked at 2 invites + wallet</div>
        </div>
      </div>

      {/* Members Joined List Table ("oikhane dekhabe ke id khulce koto deposit korce") */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
        <h2 className="text-sm font-black text-slate-100 uppercase tracking-wider flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>MY REFERRED MEMBERS &amp; DEPOSIT TRACKER</span>
          </span>
          <span className="text-xs text-cyan-400 font-mono">
            {myReferredMembers.length} Accounts
          </span>
        </h2>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
              <tr>
                <th className="p-3">User ID</th>
                <th className="p-3">Username</th>
                <th className="p-3">Phone Number</th>
                <th className="p-3">Total Deposit</th>
                <th className="p-3 text-right">Join Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-900/60 font-medium">
              {myReferredMembers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    No members have registered using your referral link yet. Share your link to start earning!
                  </td>
                </tr>
              ) : (
                myReferredMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-cyan-400">{member.id}</td>
                    <td className="p-3 font-bold text-slate-100">{member.username}</td>
                    <td className="p-3 font-mono text-amber-300">{member.phone || 'Masked'}</td>
                    <td className="p-3 font-black text-emerald-400">
                      {currencySign}{(member.totalDeposited || 0).toLocaleString()}
                    </td>
                    <td className="p-3 text-right text-slate-400 text-[11px] font-mono">
                      {member.createdAt || '2026-07-26'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

