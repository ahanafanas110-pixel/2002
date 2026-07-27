import React, { useState } from 'react';
import { Play, Search, Star, Zap, Users, Clock, Sparkles } from 'lucide-react';
import { Game } from '../types';
import { useApp } from '../context/AppContext';

export const GAMES_LIST: Game[] = [
  // 1. AVIATOR
  {
    id: 'aviator-01',
    title: 'Aviator Crash Pro',
    category: 'mini',
    provider: 'Spribe',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=400&q=80',
    tag: 'HOT',
    playersCount: 42200,
    isPlayable: true,
    gameType: 'aviator',
  },
  // 2. WINGO
  {
    id: 'wingo-03',
    title: 'WinGo Color Prediction (30s / 1M / 3M)',
    category: 'lottery',
    provider: 'JILI / TCG',
    image: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=400&q=80',
    tag: '150% BONUS',
    playersCount: 39500,
    isPlayable: true,
    gameType: 'wingo',
  },
  // 3. SUPER ACE
  {
    id: 'super-ace-07',
    title: 'Super Ace Deluxe Slots',
    category: 'slots',
    provider: 'JILI',
    image: 'https://images.unsplash.com/photo-1596838132731-3301c3fd4317?auto=format&fit=crop&w=400&q=80',
    tag: 'HOT',
    playersCount: 37300,
    isPlayable: true,
    gameType: 'slots',
  },
  // 4. MARBLES
  {
    id: 'marbles-27',
    title: 'Marbles Race Pro Arcade',
    category: 'mini',
    provider: 'Marbles',
    image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&w=400&q=80',
    tag: 'NEW',
    playersCount: 29400,
    isPlayable: true,
    gameType: 'marbles',
  },
  // 5. DRAGON TIGER
  {
    id: 'dragon-tiger-10',
    title: 'Dragon Tiger Live Cards',
    category: 'cards',
    provider: 'WG Cards',
    image: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=400&q=80',
    tag: 'HOT',
    playersCount: 31200,
    isPlayable: true,
    gameType: 'cards',
  },

  // COMING SOON GAMES
  {
    id: 'mines-02',
    title: 'Mines Sweeper Pro',
    category: 'mini',
    provider: 'Spribe',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80',
    tag: 'POPULAR',
    playersCount: 18900,
    isPlayable: false,
    gameType: 'mines',
  },
  {
    id: 'fortune-gems-04',
    title: 'Fortune Gems 3',
    category: 'slots',
    provider: 'JILI Slots',
    image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&w=400&q=80',
    tag: 'HOT',
    playersCount: 22100,
    isPlayable: false,
    gameType: 'slots',
  },
  {
    id: 'mahjong-ways-08',
    title: 'Mahjong Ways 2',
    category: 'slots',
    provider: 'PG Soft',
    image: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=400&q=80',
    tag: 'HOT',
    playersCount: 41200,
    isPlayable: false,
    gameType: 'slots',
  },
  {
    id: 'fortune-tiger-09',
    title: 'Fortune Tiger',
    category: 'slots',
    provider: 'PG Soft',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=400&q=80',
    tag: 'POPULAR',
    playersCount: 35600,
    isPlayable: false,
    gameType: 'slots',
  },
  {
    id: 'gates-olympus-10',
    title: 'Gates of Olympus 1000',
    category: 'slots',
    provider: 'Pragmatic Play',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80',
    tag: 'HOT',
    playersCount: 48900,
    isPlayable: false,
    gameType: 'slots',
  },
  {
    id: 'sweet-bonanza-11',
    title: 'Sweet Bonanza 1000',
    category: 'slots',
    provider: 'Pragmatic Play',
    image: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&w=400&q=80',
    tag: 'HOT',
    playersCount: 38200,
    isPlayable: false,
    gameType: 'slots',
  },
  {
    id: '9wickets-05',
    title: '9Wickets Sports Exchange',
    category: 'sports',
    provider: '9Wickets',
    image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=400&q=80',
    tag: 'HOT',
    playersCount: 31200,
    isPlayable: false,
    gameType: 'sports',
  },
  {
    id: 'saba-sports-06',
    title: 'SABA Live Football Sports',
    category: 'sports',
    provider: 'SABA',
    image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=400&q=80',
    tag: 'POPULAR',
    playersCount: 28400,
    isPlayable: false,
    gameType: 'sports',
  },
  {
    id: 'evo-crazytime-19',
    title: 'Evolution Crazy Time',
    category: 'live',
    provider: 'EVO',
    image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&w=400&q=80',
    tag: 'HOT',
    playersCount: 34100,
    isPlayable: false,
    gameType: 'crazytime',
  },
  {
    id: 'sexy-live-09',
    title: 'SEXY Live Dealer Baccarat',
    category: 'live',
    provider: 'SEXY',
    image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&w=400&q=80',
    tag: 'POPULAR',
    playersCount: 25400,
    isPlayable: false,
    gameType: 'live',
  },
  {
    id: 'cockfight-12',
    title: 'SV388 Live Cockfight Arena',
    category: 'cockfight',
    provider: 'SV388',
    image: 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=400&q=80',
    tag: 'HOT',
    playersCount: 22400,
    isPlayable: false,
    gameType: 'cockfight',
  }
];

interface GameGridProps {
  activeCategory: Game['category'];
  onLaunchGame: (game: Game) => void;
}

export const GameGrid: React.FC<GameGridProps> = ({ activeCategory, onLaunchGame }) => {
  const { setComingSoonModalGame } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const filteredGames = GAMES_LIST.filter((game) => {
    const matchesCat = activeCategory === 'hot' ? true : game.category === activeCategory;
    const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          game.provider.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleGameClick = (game: Game) => {
    if (game.isPlayable) {
      onLaunchGame(game);
    } else {
      setComingSoonModalGame(game);
    }
  };

  return (
    <div className="w-full my-4">
      {/* Search Header Bar */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search game or provider..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
            id="game-search-input"
          />
        </div>
        <div className="text-xs text-slate-400 font-medium">
          Showing <span className="text-slate-100 font-bold">{filteredGames.length}</span> games
        </div>
      </div>

      {/* Grid of Games */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
        {filteredGames.map((game) => {
          const isFav = favorites.includes(game.id);

          return (
            <div
              key={game.id}
              onClick={() => handleGameClick(game)}
              className="group relative bg-silver-card border border-slate-800 hover:border-slate-600 rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:shadow-cyan-950/40 transition-all duration-300 hover:-translate-y-1 flex flex-col"
              id={`game-card-${game.id}`}
            >
              {/* Image & Overlay */}
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-950">
                <img
                  src={game.image}
                  alt={game.title}
                  className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ${!game.isPlayable ? 'grayscale-[40%] opacity-85' : ''}`}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                {/* Top Tags */}
                <div className="absolute top-2 left-2 flex items-center gap-1 flex-wrap">
                  {game.isPlayable ? (
                    <span className="bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 text-[9px] font-black tracking-wider px-2 py-0.5 rounded-md shadow-md flex items-center gap-0.5">
                      <Zap className="w-2.5 h-2.5 fill-slate-950" />
                      PLAY NOW
                    </span>
                  ) : (
                    <span className="bg-amber-500/90 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded-md shadow-md flex items-center gap-1 animate-pulse">
                      <Clock className="w-2.5 h-2.5" />
                      COMING SOON
                    </span>
                  )}
                </div>

                {/* Favorite Star */}
                <button
                  onClick={(e) => toggleFavorite(game.id, e)}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-950/60 hover:bg-slate-900 text-slate-300 hover:text-amber-400 transition-colors"
                >
                  <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                </button>

                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950/50 backdrop-blur-[2px]">
                  {game.isPlayable ? (
                    <div className="w-11 h-11 rounded-full bg-silver-shiny flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 text-slate-950 fill-slate-950 ml-0.5" />
                    </div>
                  ) : (
                    <div className="px-3 py-1.5 rounded-full bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1 shadow-xl">
                      <Clock className="w-3.5 h-3.5" />
                      COMING SOON
                    </div>
                  )}
                </div>
              </div>

              {/* Game Meta Content */}
              <div className="p-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-xs sm:text-sm text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-1">
                    {game.title}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">
                    {game.provider}
                  </p>
                </div>

                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Users className="w-3 h-3 text-slate-500" />
                    <span>{(game.playersCount / 1000).toFixed(1)}k online</span>
                  </div>

                  <span className={`text-[10px] font-bold group-hover:underline flex items-center gap-0.5 ${game.isPlayable ? 'text-cyan-400' : 'text-amber-400'}`}>
                    {game.isPlayable ? 'Play' : 'Details'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
