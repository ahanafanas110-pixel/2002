import React, { useState } from 'react';
import { Flame, Zap, Gift, ShieldCheck, Trophy, ArrowRight, Copy, CheckCircle2, Share2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PromotionsView: React.FC = () => {
  const { setDepositModalOpen, setAuthModalOpen, setBonus500ModalOpen, currentUser } = useApp();
  const [copied, setCopied] = useState(false);

  const referralCode = currentUser?.id || 'GUEST';
  const referralUrl = currentUser
    ? `${window.location.origin}?ref=${referralCode}`
    : `https://silversbetvip.vercel.app?ref=REGISTER_FIRST`;

  const handleCopyLink = () => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const PROMOS = [
    {
      id: 'p0',
      title: '৳500 INSTANT REFERRAL BONUS',
      desc: '২ জন বন্ধুকে আপনার রেফার লিংক দিয়ে সাইনআপ করান এবং আপনার বিকাশ/নগদ ওয়ালেট যুক্ত করুন। কোনো ডিপোজিট ছাড়াই সরাসরি ৳৫০০ বোনাস ক্যাশ পেয়ে যাবেন!',
      tag: '500 FREE BONUS',
      badge: 'NO DEPOSIT NEEDED',
      bg: 'from-amber-950 via-slate-900 to-indigo-950',
      isReferral: true,
    },
    {
      id: 'p1',
      title: '150% FIRST DEPOSIT BONUS',
      desc: 'Deposit minimum ৳500 using bKash or Nagad & receive up to ৳15,000 extra cash bonus on instant approval!',
      tag: 'HOT PROMO',
      badge: '150% EXTRA',
      bg: 'from-slate-900 via-slate-800 to-cyan-950',
    },
    {
      id: 'p2',
      title: 'BDT 111 FREE SIGN UP BONUS',
      desc: 'Create a new account on Silvers Bet today and get ৳111 instantly added to your main gaming balance!',
      tag: 'WELCOME GIFT',
      badge: 'FREE Cash',
      bg: 'from-slate-900 via-slate-800 to-emerald-950',
    },
    {
      id: 'p3',
      title: 'DAILY SIGN-IN & LUCKY WHEEL',
      desc: 'Log in daily to claim free wheel spins. Win up to ৳50,000 jackpot or VIP upgrade points!',
      tag: 'DAILY REWARD',
      badge: 'Free Spin',
      bg: 'from-slate-900 via-slate-800 to-amber-950',
    },
    {
      id: 'p4',
      title: 'NO-RISK AVIATOR CASHBACK',
      desc: 'Play Aviator & Mines with 10% daily loss protection cashback returned to your main wallet every Monday!',
      tag: 'MINI GAMES',
      badge: '10% Cashback',
      bg: 'from-slate-900 via-slate-800 to-indigo-950',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto py-6 px-3 sm:px-6 space-y-6" id="promotions-view-root">
      <div className="text-center max-w-lg mx-auto">
        <div className="inline-flex items-center gap-1.5 bg-silver-gradient text-slate-950 font-black text-xs px-3 py-1 rounded-full mb-2">
          <Zap className="w-3.5 h-3.5 text-slate-950 fill-slate-950" />
          <span>EXCLUSIVE OFFERS</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-silver-shiny tracking-tight">
          SILVERS BET PROMOTIONS &amp; BONUSES
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Claim instant bonuses on every deposit, daily check-ins, and agent referral rewards.
        </p>
      </div>

      {/* Referral Link Box in Promotions Section */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-cyan-950 border border-amber-500/40 rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-amber-400 animate-bounce" />
            <span className="font-extrabold text-sm text-amber-300">
              আপনার ইউনিক রেফার লিংক (Invite Link):
            </span>
          </div>
          <span className="bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full">
            ৳500 FREE BONUS
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2">
          <input
            type="text"
            readOnly
            value={referralUrl}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-mono text-cyan-300 select-all focus:outline-none"
            id="promo-referral-input"
          />
          <button
            onClick={handleCopyLink}
            className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5 shrink-0 transition-transform hover:scale-105 cursor-pointer"
            id="promo-copy-link-btn"
          >
            {copied ? <CheckCircle2 className="w-4 h-4 text-slate-950" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'COPIED!' : 'COPY REFER LINK'}</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-300">
          💡 ২ জন বন্ধু এই লিংকে গিয়ে আইডি খুললেই এবং আপনি বিকাশ/নগদ ওয়ালেট যুক্ত করলেই ৳৫০০ বোনাস উপহার দেওয়া হবে!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PROMOS.map((p) => (
          <div
            key={p.id}
            className={`bg-gradient-to-br ${p.bg} border border-slate-700/80 rounded-2xl p-5 shadow-xl flex flex-col justify-between hover:border-slate-500 transition-all`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="bg-slate-950/80 text-cyan-300 font-extrabold text-[10px] px-2.5 py-0.5 rounded border border-cyan-500/30">
                  {p.tag}
                </span>
                <span className="bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black text-[10px] px-2.5 py-0.5 rounded-full shadow">
                  {p.badge}
                </span>
              </div>

              <h3 className="text-lg font-black text-slate-100 mb-2">{p.title}</h3>
              <p className="text-xs text-slate-300 font-medium leading-relaxed mb-4">{p.desc}</p>
            </div>

            {p.isReferral ? (
              <button
                onClick={() => {
                  if (!currentUser) setAuthModalOpen(true);
                  else setBonus500ModalOpen(true);
                }}
                className="w-full bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs py-2.5 rounded-xl shadow flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-[1.02]"
              >
                <Gift className="w-4 h-4" />
                <span>টাস্ক পূরণ ও ৳500 বোনাস ক্লেম করুন</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  if (!currentUser) setAuthModalOpen(true);
                  else setDepositModalOpen(true);
                }}
                className="w-full bg-silver-shiny hover:bg-white text-slate-950 font-black text-xs py-2.5 rounded-xl shadow flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-[1.02]"
              >
                <span>{currentUser ? 'Claim Deposit Bonus' : 'Register & Claim'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

