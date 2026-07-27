import React from 'react';
import { Volume2, Zap, Gift } from 'lucide-react';

export const MarqueeNotice: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border-y border-slate-800/80 py-2 px-4 shadow-inner">
      <div className="max-w-7xl mx-auto flex items-center gap-3">
        <div className="flex items-center gap-1.5 bg-silver-gradient text-slate-950 px-2.5 py-0.5 rounded-full text-[11px] font-black shrink-0 shadow-sm">
          <Volume2 className="w-3.5 h-3.5 animate-pulse" />
          <span>NOTICE</span>
        </div>
        <div className="overflow-hidden whitespace-nowrap w-full relative">
          <div className="animate-marquee inline-block text-xs font-medium text-slate-300">
            <span className="inline-flex items-center gap-2 mx-4">
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <strong className="text-slate-100 font-bold">⚡ Welcome to Silvers Bet! ⚡</strong>
            </span>
            <span className="inline-flex items-center gap-2 mx-4 text-emerald-300 font-semibold">
              <Gift className="w-3.5 h-3.5" />
              Get BDT 111 Free Sign Up Bonus + 150% First Deposit Bonus!
            </span>
            <span className="inline-flex items-center gap-2 mx-4 text-cyan-300 font-semibold">
              ⚡ Instant Auto Deposit via bKash, Nagad, Upay &amp; Rocket Cash In!
            </span>
            <span className="inline-flex items-center gap-2 mx-4 text-amber-300 font-semibold">
              🛡️ Admin Verification 24/7 Live Support
            </span>
            <span className="inline-flex items-center gap-2 mx-4 text-purple-300 font-semibold">
              🎰 Play Aviator, Mines, WinGo Color Prediction &amp; JILI Slots!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
