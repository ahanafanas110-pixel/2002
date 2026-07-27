import React from 'react';
import { Trophy, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext';

const MOCK_WINNERS = [
  { id: '1', user: '2***69', game: 'Aviator', amount: 4850, mult: '18.4x', time: '10s ago' },
  { id: '2', user: '4***06', game: 'Fortune Gems 3', amount: 12500, mult: '50.0x', time: '22s ago' },
  { id: '3', user: '8***07', game: 'Mines Pro', amount: 3200, mult: '6.4x', time: '40s ago' },
  { id: '4', user: '1***89', game: '9Wickets Sports', amount: 18000, mult: '3.2x', time: '1m ago' },
  { id: '5', user: '5***50', game: 'WinGo Color', amount: 2400, mult: '2.0x', time: '1m ago' },
  { id: '6', user: '9***12', game: 'Super Ace Deluxe', amount: 35000, mult: '120.0x', time: '2m ago' },
];

export const WinnersTicker: React.FC = () => {
  const { selectedCurrency } = useApp();
  const sign = selectedCurrency === 'BDT' ? '৳' : selectedCurrency === 'INR' ? '₹' : selectedCurrency === 'PKR' ? '₨' : '$';

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 my-3 shadow-inner overflow-hidden">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-amber-400 animate-bounce" />
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">Live Big Winners</span>
        </div>
        <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/40">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          Realtime
        </span>
      </div>

      <div className="flex gap-2.5 overflow-x-auto no-scrollbar py-1">
        {MOCK_WINNERS.map((win) => (
          <div
            key={win.id}
            className="bg-slate-950/90 border border-slate-800 hover:border-slate-700 rounded-xl p-2 min-w-[170px] shrink-0 flex items-center gap-2 transition-all hover:scale-[1.02]"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center font-black text-slate-950 text-xs shrink-0 shadow-sm">
              <Flame className="w-4 h-4 text-slate-950 fill-slate-950" />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-slate-300 truncate">{win.user}</span>
                <span className="text-[10px] text-cyan-400 font-bold bg-cyan-950/60 px-1 rounded">{win.mult}</span>
              </div>
              <div className="flex items-center justify-between gap-1 mt-0.5">
                <span className="text-xs font-black text-emerald-400">
                  {sign} {win.amount.toLocaleString()}
                </span>
                <span className="text-[9px] text-slate-500">{win.time}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
