import React from 'react';
import { X, Clock, Sparkles, Flame, ShieldCheck, ArrowRight, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ComingSoonModal: React.FC = () => {
  const { comingSoonModalGame, setComingSoonModalGame, setSupportModalOpen } = useApp();

  if (!comingSoonModalGame) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-md bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border border-amber-500/40 rounded-3xl p-6 shadow-2xl overflow-hidden"
        id="coming-soon-modal-box"
      >
        {/* Glow backdrop behind */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={() => setComingSoonModalGame(null)}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors z-10"
          id="close-coming-soon-btn"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          {/* Game Image Banner */}
          <div className="relative w-28 h-28 rounded-2xl overflow-hidden border-2 border-amber-400/60 shadow-xl mb-4 group">
            <img
              src={comingSoonModalGame.image}
              alt={comingSoonModalGame.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent flex items-end justify-center pb-2">
              <span className="bg-amber-500 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md animate-pulse">
                <Clock className="w-3 h-3" />
                COMING SOON
              </span>
            </div>
          </div>

          <h3 className="text-xl font-extrabold text-slate-100 mb-1 flex items-center justify-center gap-2">
            <span>{comingSoonModalGame.title}</span>
          </h3>

          <div className="inline-flex items-center gap-1.5 bg-slate-800/80 border border-slate-700 px-3 py-1 rounded-full text-xs text-amber-400 font-bold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Provider: {comingSoonModalGame.provider}
          </div>

          <div className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-4 text-xs text-slate-300 space-y-2 mb-5 text-left">
            <div className="flex items-start gap-2">
              <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p>
                <strong>শীঘ্রই আসছে!</strong> গেম ডেভেলপমেন্ট টিম এই গেমের সার্ভার ও প্রোভাইডার এপিআই অপটিমাইজ করছে।
              </p>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <p>
                এখনই উপভোগ করতে পারবেন আমাদের <strong>৫ টি লাইভ গেম</strong>: Aviator, WinGo, Super Ace, Marbles, এবং Dragon Tiger!
              </p>
            </div>
          </div>

          <div className="w-full flex flex-col gap-2.5">
            <button
              onClick={() => {
                setComingSoonModalGame(null);
              }}
              className="w-full py-3 rounded-xl font-black text-xs text-slate-950 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-lg shadow-amber-950/30 transition-all flex items-center justify-center gap-2"
              id="play-active-games-btn"
            >
              <Flame className="w-4 h-4" />
              প্লে করুন লাইভ ৫ টি গেম
            </button>

            <button
              onClick={() => {
                setComingSoonModalGame(null);
                setSupportModalOpen(true);
              }}
              className="w-full py-2.5 rounded-xl font-bold text-xs text-slate-300 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 transition-colors flex items-center justify-center gap-2"
              id="support-from-coming-soon-btn"
            >
              ২৪/৭ কাস্টমার সাপোর্ট
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
