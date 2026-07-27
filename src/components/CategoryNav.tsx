import React from 'react';
import { Flame, Trophy, Gamepad2, Dices, Tv, Fish, Layers, Swords, Radio, Ticket } from 'lucide-react';
import { Game } from '../types';

interface CategoryNavProps {
  activeCategory: string;
  onSelectCategory: (cat: Game['category']) => void;
}

const CATEGORIES: { id: Game['category']; label: string; icon: React.ElementType }[] = [
  { id: 'hot', label: 'Hot', icon: Flame },
  { id: 'mini', label: 'Mini Games', icon: Gamepad2 },
  { id: 'sports', label: 'Sports', icon: Trophy },
  { id: 'slots', label: 'Slots', icon: Dices },
  { id: 'live', label: 'Live Dealer', icon: Tv },
  { id: 'cards', label: 'Cards', icon: Layers },
  { id: 'fishing', label: 'Fishing', icon: Fish },
  { id: 'cockfight', label: 'Cock Fight', icon: Swords },
  { id: 'esports', label: 'E-Sports', icon: Radio },
  { id: 'lottery', label: 'Lottery', icon: Ticket },
];

export const CategoryNav: React.FC<CategoryNavProps> = ({ activeCategory, onSelectCategory }) => {
  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2 my-2 border-b border-slate-800/80">
      <div className="flex items-center gap-2 min-w-max px-1">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-silver-gradient text-slate-950 shadow-md shadow-slate-300/10 scale-105 ring-1 ring-slate-200'
                  : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
              }`}
              id={`cat-tab-${cat.id}`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
