import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { MarqueeNotice } from './components/MarqueeNotice';
import { BannerCarousel } from './components/BannerCarousel';
import { WinnersTicker } from './components/WinnersTicker';
import { CategoryNav } from './components/CategoryNav';
import { GameGrid } from './components/GameGrid';
import { DepositModal } from './components/DepositModal';
import { WithdrawModal } from './components/WithdrawModal';
import { AuthModal } from './components/AuthModal';
import { PlayableGameModal } from './components/PlayableGameModal';
import { ComingSoonModal } from './components/ComingSoonModal';
import { SupportModal } from './components/SupportModal';
import { AdminPanel } from './components/AdminPanel';
import { MineView } from './components/MineView';
import { PromotionsView } from './components/PromotionsView';
import { AgentView } from './components/AgentView';
import { BottomNav } from './components/BottomNav';
import { Game } from './types';
import { ShieldAlert, AlertOctagon } from 'lucide-react';

const MainContent: React.FC = () => {
  const { activeTab, currentUser } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<Game['category']>('hot');
  const [activePlayGame, setActivePlayGame] = useState<Game | null>(null);

  return (
    <div className="min-h-screen bg-silver-dark text-slate-100 flex flex-col font-sans pb-20 selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Header */}
      <Header />

      {/* Banned Alert Banner for Current User if Banned */}
      {currentUser?.isBanned && (
        <div className="bg-rose-950 border-b border-rose-500/80 px-4 py-2 text-center text-xs font-bold text-rose-200 flex items-center justify-center gap-2 animate-pulse z-30">
          <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0" />
          <span>
            ACCOUNT BANNED: User ID <strong>{currentUser.id}</strong> has been restricted by Silvers Bet Risk Control. ({currentUser.banReason || 'Policy Violation'})
          </span>
        </div>
      )}

      {/* Page Views Router */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6">
        {activeTab === 'home' && (
          <>
            <MarqueeNotice />
            <BannerCarousel />
            <WinnersTicker />
            <CategoryNav
              activeCategory={selectedCategory}
              onSelectCategory={(cat) => setSelectedCategory(cat)}
            />
            <GameGrid
              activeCategory={selectedCategory}
              onLaunchGame={(game) => setActivePlayGame(game)}
            />
          </>
        )}

        {activeTab === 'promo' && <PromotionsView />}
        {activeTab === 'agent' && <AgentView />}
        {activeTab === 'mine' && <MineView />}
        {activeTab === 'admin' && <AdminPanel />}
      </main>

      {/* Global Modals */}
      <DepositModal />
      <WithdrawModal />
      <AuthModal />
      <ComingSoonModal />
      <SupportModal />
      <PlayableGameModal
        game={activePlayGame}
        onClose={() => setActivePlayGame(null)}
      />

      {/* Mobile & Desktop Navigation Bar */}
      <BottomNav />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
