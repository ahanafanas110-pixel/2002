import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Zap, Trophy, ShieldCheck, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext';

const BANNERS = [
  {
    id: 1,
    title: "150% WELCOME DEPOSIT BONUS",
    subtitle: "Double your first deposit instantly on bKash, Nagad & Rocket!",
    tag: "SPECIAL PROMO",
    color: "from-slate-900 via-slate-800 to-cyan-950",
    badge: "150% Extra",
    icon: Flame,
    btnText: "Claim Bonus Now",
    action: 'deposit'
  },
  {
    id: 2,
    title: "SILVERS BET AVIATOR & MINES",
    subtitle: "Play instant cashout crash games & win up to 100x multiplier!",
    tag: "HOT MINI GAMES",
    color: "from-slate-900 via-slate-800 to-emerald-950",
    badge: "Instant Cashout",
    icon: Zap,
    btnText: "Play Aviator",
    action: 'aviator'
  },
  {
    id: 3,
    title: "SPORTS BETTING & EXCHANGE",
    subtitle: "Cricket World Cup, Football Leagues, 9Wickets & SABA Sports",
    tag: "LIVE SPORTS",
    color: "from-slate-900 via-slate-800 to-indigo-950",
    badge: "Top Odds",
    icon: Trophy,
    btnText: "Explore Sports",
    action: 'sports'
  },
  {
    id: 4,
    title: "DAILY LUCKY WHEEL & SIGN-IN",
    subtitle: "Spin the wheel every day to win free cash prizes & mystery rewards!",
    tag: "DAILY REWARDS",
    color: "from-slate-900 via-slate-800 to-amber-950",
    badge: "Free Spin",
    icon: ShieldCheck,
    btnText: "Spin & Win",
    action: 'spin'
  }
];

export const BannerCarousel: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { setDepositModalOpen } = useApp();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const handleNext = () => setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
  const handlePrev = () => setCurrentIndex((prev) => (prev - 1 + BANNERS.length) % BANNERS.length);

  const banner = BANNERS[currentIndex];
  const IconComp = banner.icon;

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-800 shadow-xl bg-slate-900 my-4" id="banner-carousel">
      <div className={`w-full p-6 sm:p-8 bg-gradient-to-r ${banner.color} transition-all duration-700 min-h-[180px] sm:min-h-[220px] flex flex-col justify-between relative`}>
        {/* Background Decorative Pattern */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-200 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative z-10 max-w-xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-slate-800/90 text-cyan-300 text-[10px] font-black tracking-widest px-2.5 py-1 rounded-md border border-cyan-500/30 uppercase">
              {banner.tag}
            </span>
            <span className="bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              {banner.badge}
            </span>
          </div>

          <h2 className="text-xl sm:text-3xl font-black text-silver-shiny tracking-tight mb-1.5 drop-shadow-md">
            {banner.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 font-medium line-clamp-2 mb-4">
            {banner.subtitle}
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between mt-2">
          <button
            onClick={() => setDepositModalOpen(true)}
            className="bg-silver-shiny hover:bg-white text-slate-950 font-black text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <IconComp className="w-4 h-4 text-slate-900" />
            <span>{banner.btnText}</span>
          </button>

          {/* Dots Indicator */}
          <div className="flex items-center gap-1.5">
            {BANNERS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === currentIndex ? 'w-6 bg-cyan-400' : 'w-2 bg-slate-700 hover:bg-slate-500'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Carousel Navigation Arrows */}
        <button
          onClick={handlePrev}
          className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/60 hover:bg-slate-950 text-slate-300 hover:text-white border border-slate-700/50 backdrop-blur-sm transition-all"
          id="banner-prev-btn"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          onClick={handleNext}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/60 hover:bg-slate-950 text-slate-300 hover:text-white border border-slate-700/50 backdrop-blur-sm transition-all"
          id="banner-next-btn"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
