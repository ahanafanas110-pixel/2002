import React, { useState, useEffect } from 'react';
import { X, Plane, Bomb, Dices, RotateCw, Trophy, AlertTriangle, Zap, History, CheckCircle2, DollarSign, Clock, Swords, Crosshair, Target, ShieldAlert, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Game } from '../types';

interface PlayableGameModalProps {
  game: Game | null;
  onClose: () => void;
}

interface WingoHistoryItem {
  period: string;
  number: number;
  bigSmall: 'BIG' | 'SMALL';
  color: 'green' | 'red' | 'violet' | 'green-violet' | 'red-violet';
}

interface WingoMyBetRecord {
  id: string;
  period: string;
  target: string;
  betAmount: number;
  drawNum: number;
  drawColor: 'green' | 'red' | 'violet' | 'green-violet' | 'red-violet';
  drawBigSmall: 'BIG' | 'SMALL';
  status: 'WIN' | 'LOSS';
  payout: number;
  timestamp: string;
}

export const PlayableGameModal: React.FC<PlayableGameModalProps> = ({ game, onClose }) => {
  const { currentUser, placeBet, manualCreditUser, selectedCurrency } = useApp();
  const currencySign = selectedCurrency === 'BDT' ? '৳' : selectedCurrency === 'INR' ? '₹' : selectedCurrency === 'PKR' ? '₨' : '$';

  const [betAmount, setBetAmount] = useState<number>(100);
  const [customBetInput, setCustomBetInput] = useState<string>('100');
  const [activeTab, setActiveTab] = useState<'game' | 'history'>('game');
  const [wingoSubTab, setWingoSubTab] = useState<'betting' | 'gameHistory' | 'myHistory'>('betting');
  const [wingoMyHistory, setWingoMyHistory] = useState<WingoMyBetRecord[]>([]);

  // ----------------------------------------------------
  // AVIATOR AUTOMATED LIVE LOOP ENGINE
  // ----------------------------------------------------
  const [aviatorStage, setAviatorStage] = useState<'waiting' | 'flying' | 'crashed'>('waiting');
  const [aviatorCountdown, setAviatorCountdown] = useState<number>(5);
  const [multiplier, setMultiplier] = useState<number>(1.00);
  const [crashPoint, setCrashPoint] = useState<number>(2.4);
  const [userBetPlaced, setUserBetPlaced] = useState<boolean>(false);
  const [betPlacedAmount, setBetPlacedAmount] = useState<number>(0);
  const [cashedMultiplier, setCashedMultiplier] = useState<number | null>(null);
  const [recentCrashHistory, setRecentCrashHistory] = useState<number[]>([1.42, 2.15, 1.08, 14.20, 3.12, 1.95, 8.40, 1.15]);

  // Aviator loop handler
  useEffect(() => {
    if (!game || game.gameType !== 'aviator') return;

    let timer: any;

    if (aviatorStage === 'waiting') {
      timer = setInterval(() => {
        setAviatorCountdown((prev) => {
          if (prev <= 1) {
            // Start Flight
            const newCrash = Number((1.1 + Math.random() * Math.random() * 15).toFixed(2));
            setCrashPoint(newCrash);
            setMultiplier(1.00);
            setCashedMultiplier(null);
            setAviatorStage('flying');
            return 5;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (aviatorStage === 'flying') {
      timer = setInterval(() => {
        setMultiplier((prev) => {
          const step = prev < 2 ? 0.04 : prev < 5 ? 0.08 : 0.15;
          const next = Number((prev + step).toFixed(2));
          if (next >= crashPoint) {
            setAviatorStage('crashed');
            setRecentCrashHistory((prevHist) => [crashPoint, ...prevHist.slice(0, 15)]);

            // If user bet but didn't cash out
            if (userBetPlaced && !cashedMultiplier) {
              placeBet(game.title, betPlacedAmount, 0);
              setResultModal({
                isWin: false,
                title: '💥 FLEW AWAY!',
                subtitle: `Plane crashed at ${crashPoint.toFixed(2)}x`
              });
            }
            setUserBetPlaced(false);
            setBetPlacedAmount(0);

            // Wait 3 seconds then go to next waiting stage
            setTimeout(() => {
              setAviatorStage('waiting');
              setAviatorCountdown(5);
            }, 3000);

            clearInterval(timer);
            return crashPoint;
          }
          return next;
        });
      }, 100);
    }

    return () => clearInterval(timer);
  }, [aviatorStage, crashPoint, userBetPlaced, cashedMultiplier, betPlacedAmount, game, placeBet]);

  // Place Bet for next round
  const handleAviatorBet = () => {
    const amt = Number(customBetInput) || betAmount;
    if (!currentUser || currentUser.balance < amt) {
      alert('Insufficient Balance! Please deposit.');
      return;
    }
    setUserBetPlaced(true);
    setBetPlacedAmount(amt);
    setCashedMultiplier(null);
  };

  // Cashout during flight
  const handleAviatorCashout = () => {
    if (aviatorStage !== 'flying' || !userBetPlaced || cashedMultiplier) return;
    setCashedMultiplier(multiplier);
    if (game) {
      placeBet(game.title, betPlacedAmount, multiplier);
      const wonAmt = Math.floor(betPlacedAmount * multiplier);
      setResultModal({
        isWin: true,
        title: '🚀 AVIATOR CASHED OUT!',
        subtitle: `Cashed out at ${multiplier.toFixed(2)}x Multiplier`,
        amount: wonAmt
      });
    }
  };

  // ----------------------------------------------------
  // MINES LOGIC
  // ----------------------------------------------------
  const [mines, setMines] = useState<number[]>([]);
  const [revealed, setRevealed] = useState<boolean[]>(Array(25).fill(false));
  const [minesGameActive, setMinesGameActive] = useState<boolean>(false);
  const [minesMultiplier, setMinesMultiplier] = useState<number>(1.00);
  const [minesGameOver, setMinesGameOver] = useState<boolean>(false);

  const startMinesGame = () => {
    const amt = Number(customBetInput) || betAmount;
    if (!game || !currentUser || currentUser.balance < amt) {
      alert('Insufficient balance!');
      return;
    }

    const newMines: number[] = [];
    while (newMines.length < 3) {
      const r = Math.floor(Math.random() * 25);
      if (!newMines.includes(r)) newMines.push(r);
    }
    setMines(newMines);
    setRevealed(Array(25).fill(false));
    setMinesGameActive(true);
    setMinesGameOver(false);
    setMinesMultiplier(1.00);
  };

  const clickMinesTile = (idx: number) => {
    if (!game || !minesGameActive || revealed[idx] || minesGameOver) return;

    const nextRevealed = [...revealed];
    nextRevealed[idx] = true;
    setRevealed(nextRevealed);

    const amt = Number(customBetInput) || betAmount;
    if (mines.includes(idx)) {
      setMinesGameOver(true);
      setMinesGameActive(false);
      placeBet(game.title, amt, 0);
      setResultModal({
        isWin: false,
        title: '💣 BOOM! HIT A MINE!',
        subtitle: 'Better luck next time!'
      });
    } else {
      const countSafe = nextRevealed.filter((r, i) => r && !mines.includes(i)).length;
      const nextMult = Number((1 + countSafe * 0.25).toFixed(2));
      setMinesMultiplier(nextMult);
    }
  };

  const cashoutMines = () => {
    if (!game || !minesGameActive || minesGameOver) return;
    const amt = Number(customBetInput) || betAmount;
    setMinesGameActive(false);
    placeBet(game.title, amt, minesMultiplier);
    const wonAmt = Math.floor(amt * minesMultiplier);
    setResultModal({
      isWin: true,
      title: '💎 MINES CASHED OUT!',
      subtitle: `Multiplier reached ${minesMultiplier}x`,
      amount: wonAmt
    });
  };

  // ----------------------------------------------------
  // WINGO COLOR & NUMBER PREDICTION LOGIC (Markets: 30s, 1M, 3M, 5M)
  // ----------------------------------------------------
  const [wingoMarket, setWingoMarket] = useState<'30s' | '1min' | '3min' | '5min'>('1min');
  
  const getMarketDuration = (m: '30s' | '1min' | '3min' | '5min') => {
    switch (m) {
      case '30s': return 30;
      case '1min': return 60;
      case '3min': return 180;
      case '5min': return 300;
    }
  };

  const [historyPage, setHistoryPage] = useState<number>(1);
  const [wingoTimer, setWingoTimer] = useState<number>(60);
  const [currentPeriod, setCurrentPeriod] = useState<string>('202607261M1050');
  const [selectedBetType, setSelectedBetType] = useState<string | null>(null); // e.g. 'green', '0', 'BIG'
  const [activeWingoBets, setActiveWingoBets] = useState<{ id: string; type: string; amount: number }[]>([]);
  const [wingoHistory, setWingoHistory] = useState<WingoHistoryItem[]>(() => {
    // Generate initial 100 history rows for WinGO market
    const list: WingoHistoryItem[] = [];
    const baseStart = 1049;
    for (let i = 0; i < 100; i++) {
      const num = Math.floor(Math.random() * 10);
      const isBig = num >= 5;
      let col: WingoHistoryItem['color'] = num % 2 === 0 ? 'red' : 'green';
      if (num === 0) col = 'red-violet';
      if (num === 5) col = 'green-violet';
      list.push({
        period: `202607261M${baseStart - i}`,
        number: num,
        bigSmall: isBig ? 'BIG' : 'SMALL',
        color: col
      });
    }
    return list;
  });

  // Handle market tab change
  const handleMarketChange = (m: '30s' | '1min' | '3min' | '5min') => {
    setWingoMarket(m);
    const dur = getMarketDuration(m);
    setWingoTimer(dur);
    const code = m === '30s' ? '30S' : m === '1min' ? '1M' : m === '3min' ? '3M' : '5M';
    setCurrentPeriod(`20260726${code}${Math.floor(1000 + Math.random() * 9000)}`);
    setSelectedBetType(null);
    setHistoryPage(1);

    // Generate 100 history rows specific to selected market
    const list: WingoHistoryItem[] = [];
    const baseNum = Math.floor(2000 + Math.random() * 7000);
    for (let i = 0; i < 100; i++) {
      const num = Math.floor(Math.random() * 10);
      const isBig = num >= 5;
      let col: WingoHistoryItem['color'] = num % 2 === 0 ? 'red' : 'green';
      if (num === 0) col = 'red-violet';
      if (num === 5) col = 'green-violet';
      list.push({
        period: `20260726${code}${baseNum - i}`,
        number: num,
        bigSmall: isBig ? 'BIG' : 'SMALL',
        color: col
      });
    }
    setWingoHistory(list);
  };

  // WinGO Timer effect
  useEffect(() => {
    if (!game || game.gameType !== 'wingo') return;

    const interval = setInterval(() => {
      setWingoTimer((prev) => {
        if (prev <= 1) {
          // Draw result
          const drawNum = Math.floor(Math.random() * 10);
          const isBig = drawNum >= 5;
          let drawColor: WingoHistoryItem['color'] = drawNum % 2 === 0 ? 'red' : 'green';
          if (drawNum === 0) drawColor = 'red-violet';
          if (drawNum === 5) drawColor = 'green-violet';

          const newHistItem: WingoHistoryItem = {
            period: currentPeriod,
            number: drawNum,
            bigSmall: isBig ? 'BIG' : 'SMALL',
            color: drawColor
          };

          setWingoHistory((prevHist) => [newHistItem, ...prevHist]);
          
          // Increment period
          const code = wingoMarket === '30s' ? '30S' : wingoMarket === '1min' ? '1M' : wingoMarket === '3min' ? '3M' : '5M';
          setCurrentPeriod(`20260726${code}${Math.floor(1000 + Math.random() * 9000)}`);

          // Check if any active bets won
          if (activeWingoBets.length > 0 && currentUser) {
            let totalWon = 0;
            let totalBetAmount = 0;
            const winningDetails: string[] = [];
            const newRecords: WingoMyBetRecord[] = [];

            activeWingoBets.forEach((bet) => {
              totalBetAmount += bet.amount;
              let winMultiplier = 0;
              const target = bet.type;

              if (target === 'BIG' && isBig) winMultiplier = 2.0;
              else if (target === 'SMALL' && !isBig) winMultiplier = 2.0;
              else if (target === 'green' && (drawColor === 'green' || drawColor === 'green-violet')) {
                winMultiplier = drawNum === 5 ? 1.5 : 2.0;
              } else if (target === 'red' && (drawColor === 'red' || drawColor === 'red-violet')) {
                winMultiplier = drawNum === 0 ? 1.5 : 2.0;
              } else if (target === 'violet' && (drawNum === 0 || drawNum === 5)) {
                winMultiplier = 4.5;
              } else if (target === drawNum.toString()) {
                winMultiplier = 9.0; // Exact number match
              }

              const isWin = winMultiplier > 0;
              const wonAmt = isWin ? Math.floor(bet.amount * winMultiplier) : 0;
              if (isWin) {
                totalWon += wonAmt;
                winningDetails.push(`${bet.type.toUpperCase()} (+${currencySign}${wonAmt})`);
              }

              newRecords.push({
                id: Math.random().toString(36).substring(2, 9),
                period: currentPeriod,
                target: bet.type.toUpperCase(),
                betAmount: bet.amount,
                drawNum: drawNum,
                drawColor: drawColor,
                drawBigSmall: isBig ? 'BIG' : 'SMALL',
                status: isWin ? 'WIN' : 'LOSS',
                payout: wonAmt,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
              });
            });

            setWingoMyHistory((prev) => [...newRecords, ...prev]);

            if (totalWon > 0) {
              manualCreditUser(currentUser.id, totalWon, `WinGO Period ${currentPeriod} Win`);
              setResultModal({
                isWin: true,
                title: '🎉 CONGRATULATIONS! YOU WON!',
                subtitle: `Period ${currentPeriod} Draw: ${drawNum} (${drawColor.toUpperCase()} | ${isBig ? 'BIG' : 'SMALL'}). Won: ${winningDetails.join(', ')}`,
                amount: totalWon
              });
            } else {
              setResultModal({
                isWin: false,
                title: '💔 BETTER LUCK NEXT TIME!',
                subtitle: `Period ${currentPeriod} Draw: ${drawNum} (${drawColor.toUpperCase()} | ${isBig ? 'BIG' : 'SMALL'}). Placed ${activeWingoBets.length} bet(s) total ${currencySign}${totalBetAmount}`
              });
            }

            setActiveWingoBets([]);
            setSelectedBetType(null);
          }

          return getMarketDuration(wingoMarket); // Reset market timer
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [game, currentPeriod, activeWingoBets, placeBet, manualCreditUser, currentUser, currencySign, wingoMarket]);

  // Result Celebration Popup State
  const [resultModal, setResultModal] = useState<{
    isWin: boolean;
    title: string;
    subtitle: string;
    amount?: number;
  } | null>(null);

  // Auto close result modal after 3 seconds!
  useEffect(() => {
    if (resultModal) {
      const timer = setTimeout(() => {
        setResultModal(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [resultModal]);

  // Place WinGO bet (supports multiple simultaneous bets per period, disabled in last 5 seconds)
  const confirmWingoBet = () => {
    if (wingoTimer <= 5) {
      alert('🛑 Betting is CLOSED in the last 5 seconds of the draw timer! Please wait for the next period.');
      return;
    }

    const amt = Number(customBetInput) || betAmount;
    if (!selectedBetType) {
      alert('Please select a color, number (0-9), or Big/Small first!');
      return;
    }
    if (!currentUser || currentUser.balance < amt) {
      alert('Insufficient balance!');
      return;
    }

    // Deduct bet amount immediately
    placeBet(`${game?.title || 'WinGO'} (${selectedBetType.toUpperCase()})`, amt, 0);

    const newBet = {
      id: Math.random().toString(36).substring(2, 9),
      type: selectedBetType,
      amount: amt
    };

    setActiveWingoBets((prev) => [...prev, newBet]);
    setSelectedBetType(null); // Clear selection so user can select & bet on another option immediately!
  };

  // ----------------------------------------------------
  // FORTUNE GEMS SLOT LOGIC
  // ----------------------------------------------------
  const [slotReels, setSlotReels] = useState<string[]>(['💎', '💎', '💎']);
  const [slotSpinning, setSlotSpinning] = useState<boolean>(false);
  const [slotWinMessage, setSlotWinMessage] = useState<string | null>(null);

  const spinSlot = () => {
    const amt = Number(customBetInput) || betAmount;
    if (!game || !currentUser || currentUser.balance < amt) {
      alert('Insufficient balance!');
      return;
    }

    setSlotSpinning(true);
    setSlotWinMessage(null);

    const symbols = ['💎', '👑', '🎰', '🔔', '7️⃣', '🍒'];

    setTimeout(() => {
      const r1 = symbols[Math.floor(Math.random() * symbols.length)];
      const r2 = symbols[Math.floor(Math.random() * symbols.length)];
      const r3 = symbols[Math.floor(Math.random() * symbols.length)];

      setSlotReels([r1, r2, r3]);
      setSlotSpinning(false);

      if (r1 === r2 && r2 === r3) {
        const mult = r1 === '💎' ? 10 : r1 === '👑' ? 8 : 5;
        setSlotWinMessage(`JACKPOT 3x MATCH! Won ${currencySign}${amt * mult}`);
        placeBet(game.title, amt, mult);
        setResultModal({
          isWin: true,
          title: '🎰 JACKPOT 3x MATCH!',
          subtitle: `Matched 3x ${r1}`,
          amount: Math.floor(amt * mult)
        });
      } else if (r1 === r2 || r2 === r3 || r1 === r3) {
        setSlotWinMessage(`Double Match! Won ${currencySign}${amt * 1.8}`);
        placeBet(game.title, amt, 1.8);
        setResultModal({
          isWin: true,
          title: '🎉 DOUBLE MATCH WIN!',
          subtitle: `Matched 2 symbols!`,
          amount: Math.floor(amt * 1.8)
        });
      } else {
        setSlotWinMessage(null);
        placeBet(game.title, amt, 0);
        setResultModal({
          isWin: false,
          title: '💔 NO MATCH!',
          subtitle: 'Better luck next spin!'
        });
      }
    }, 1200);
  };

  // ----------------------------------------------------
  // LIVE SPORTS & ESPORTS EXCHANGE LOGIC
  // ----------------------------------------------------
  const [sportsBetting, setSportsBetting] = useState<boolean>(false);
  const playSportsBet = (matchTitle: string, selection: string, odds: number) => {
    const amt = Number(customBetInput) || betAmount;
    if (!game || !currentUser || currentUser.balance < amt) {
      alert('Insufficient balance!');
      return;
    }

    setSportsBetting(true);
    placeBet(`${game.title}: ${matchTitle} (${selection})`, amt, 0);

    setTimeout(() => {
      setSportsBetting(false);
      const win = Math.random() < 0.48; // 48% win chance
      if (win) {
        const payout = Math.floor(amt * odds);
        manualCreditUser(currentUser.id, payout, `Sports Bet Won: ${selection}`);
        setResultModal({
          isWin: true,
          title: '⚽ SPORTS BET WINNER!',
          subtitle: `${matchTitle} - Selected: ${selection} @ ${odds}x Odds`,
          amount: payout
        });
      } else {
        setResultModal({
          isWin: false,
          title: '💔 MATCH LOST!',
          subtitle: `${matchTitle} - Selected: ${selection} @ ${odds}x. Better luck next match!`
        });
      }
    }, 1500);
  };

  // ----------------------------------------------------
  // LIVE CASINO BACCARAT LOGIC
  // ----------------------------------------------------
  const [baccaratDealing, setBaccaratDealing] = useState<boolean>(false);

  const playBaccarat = (selection: 'Player' | 'Banker' | 'Tie') => {
    const amt = Number(customBetInput) || betAmount;
    if (!game || !currentUser || currentUser.balance < amt) {
      alert('Insufficient balance!');
      return;
    }

    setBaccaratDealing(true);
    placeBet(`${game.title} Baccarat (${selection})`, amt, 0);

    setTimeout(() => {
      const pScore = Math.floor(Math.random() * 10);
      const bScore = Math.floor(Math.random() * 10);
      setBaccaratDealing(false);

      let winner: 'Player' | 'Banker' | 'Tie' = 'Player';
      if (pScore > bScore) winner = 'Player';
      else if (bScore > pScore) winner = 'Banker';
      else winner = 'Tie';

      const isWin = selection === winner;
      const odds = selection === 'Tie' ? 8.0 : selection === 'Banker' ? 1.95 : 2.0;

      if (isWin) {
        const payout = Math.floor(amt * odds);
        manualCreditUser(currentUser.id, payout, `Baccarat Won (${selection})`);
        setResultModal({
          isWin: true,
          title: `♦️ BACCARAT ${winner.toUpperCase()} WIN!`,
          subtitle: `Player: ${pScore} Points vs Banker: ${bScore} Points`,
          amount: payout
        });
      } else {
        setResultModal({
          isWin: false,
          title: '💔 BACCARAT LOSS!',
          subtitle: `Winner was ${winner.toUpperCase()} (Player: ${pScore} vs Banker: ${bScore})`
        });
      }
    }, 1500);
  };

  // ----------------------------------------------------
  // LIVE ROULETTE LOGIC
  // ----------------------------------------------------
  const [rouletteSpinning, setRouletteSpinning] = useState<boolean>(false);
  const playRoulette = (selection: 'RED' | 'BLACK' | 'GREEN (0)' | 'EVEN' | 'ODD') => {
    const amt = Number(customBetInput) || betAmount;
    if (!game || !currentUser || currentUser.balance < amt) {
      alert('Insufficient balance!');
      return;
    }

    setRouletteSpinning(true);
    placeBet(`${game.title} Roulette (${selection})`, amt, 0);

    setTimeout(() => {
      const num = Math.floor(Math.random() * 37); // 0-36
      const isGreen = num === 0;
      const isRed = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(num);
      const isBlack = !isGreen && !isRed;
      const isEven = num !== 0 && num % 2 === 0;
      const isOdd = num % 2 !== 0;

      let isWin = false;
      let odds = 2.0;

      if (selection === 'GREEN (0)' && isGreen) { isWin = true; odds = 36.0; }
      else if (selection === 'RED' && isRed) { isWin = true; odds = 2.0; }
      else if (selection === 'BLACK' && isBlack) { isWin = true; odds = 2.0; }
      else if (selection === 'EVEN' && isEven) { isWin = true; odds = 2.0; }
      else if (selection === 'ODD' && isOdd) { isWin = true; odds = 2.0; }

      setRouletteSpinning(false);
      const colorText = isGreen ? 'GREEN 0' : isRed ? 'RED' : 'BLACK';

      if (isWin) {
        const payout = Math.floor(amt * odds);
        manualCreditUser(currentUser.id, payout, `Roulette Won (${selection})`);
        setResultModal({
          isWin: true,
          title: '🎡 ROULETTE WINNER!',
          subtitle: `Ball landed on ${num} (${colorText})!`,
          amount: payout
        });
      } else {
        setResultModal({
          isWin: false,
          title: '💔 ROULETTE LOSS!',
          subtitle: `Ball landed on ${num} (${colorText}). Selected: ${selection}`
        });
      }
    }, 1600);
  };

  // ----------------------------------------------------
  // CRAZY TIME WHEEL LOGIC
  // ----------------------------------------------------
  const [crazySpinning, setCrazySpinning] = useState<boolean>(false);
  const playCrazyTime = (selection: '1X' | '2X' | '5X' | '10X' | 'COIN FLIP' | 'PACHINKO' | 'CRAZY TIME') => {
    const amt = Number(customBetInput) || betAmount;
    if (!game || !currentUser || currentUser.balance < amt) {
      alert('Insufficient balance!');
      return;
    }

    setCrazySpinning(true);
    placeBet(`${game.title} (${selection})`, amt, 0);

    setTimeout(() => {
      const segments = ['1X', '1X', '2X', '1X', '5X', '2X', '10X', 'COIN FLIP', 'PACHINKO', 'CRAZY TIME'];
      const landed = segments[Math.floor(Math.random() * segments.length)];
      setCrazySpinning(false);

      const isWin = selection === landed;
      let odds = 2.0;
      if (landed === '1X') odds = 2.0;
      else if (landed === '2X') odds = 3.0;
      else if (landed === '5X') odds = 6.0;
      else if (landed === '10X') odds = 11.0;
      else if (landed === 'COIN FLIP') odds = 25.0;
      else if (landed === 'PACHINKO') odds = 35.0;
      else if (landed === 'CRAZY TIME') odds = 50.0;

      if (isWin) {
        const payout = Math.floor(amt * odds);
        manualCreditUser(currentUser.id, payout, `Crazy Time Won (${landed})`);
        setResultModal({
          isWin: true,
          title: '🎡 CRAZY TIME WINNER!',
          subtitle: `Wheel landed on ${landed}! Multiplier: ${odds}x`,
          amount: payout
        });
      } else {
        setResultModal({
          isWin: false,
          title: '💔 WHEEL LANDED ON ' + landed,
          subtitle: `Selected: ${selection}. Better luck next spin!`
        });
      }
    }, 1800);
  };

  // ----------------------------------------------------
  // DRAGON TIGER & CARDS LOGIC
  // ----------------------------------------------------
  const [cardDealing, setCardDealing] = useState<boolean>(false);
  const playDragonTiger = (selection: 'Dragon' | 'Tiger' | 'Tie') => {
    const amt = Number(customBetInput) || betAmount;
    if (!game || !currentUser || currentUser.balance < amt) {
      alert('Insufficient balance!');
      return;
    }

    setCardDealing(true);
    placeBet(`${game.title} (${selection})`, amt, 0);

    setTimeout(() => {
      const dVal = Math.floor(Math.random() * 13) + 1; // 1-13
      const tVal = Math.floor(Math.random() * 13) + 1;
      setCardDealing(false);

      let winner: 'Dragon' | 'Tiger' | 'Tie' = 'Dragon';
      if (dVal > tVal) winner = 'Dragon';
      else if (tVal > dVal) winner = 'Tiger';
      else winner = 'Tie';

      const isWin = selection === winner;
      const odds = selection === 'Tie' ? 11.0 : 2.0;

      if (isWin) {
        const payout = Math.floor(amt * odds);
        manualCreditUser(currentUser.id, payout, `Dragon Tiger Won (${selection})`);
        setResultModal({
          isWin: true,
          title: `🐉 DRAGON TIGER ${winner.toUpperCase()} WIN!`,
          subtitle: `Dragon Card: ${dVal} vs Tiger Card: ${tVal}`,
          amount: payout
        });
      } else {
        setResultModal({
          isWin: false,
          title: '💔 CARD MATCH LOST!',
          subtitle: `Winner was ${winner.toUpperCase()} (Dragon: ${dVal} vs Tiger: ${tVal})`
        });
      }
    }, 1400);
  };

  // ----------------------------------------------------
  // OCEAN FISHING JOY CANNON LOGIC
  // ----------------------------------------------------
  const [fishingShooting, setFishingShooting] = useState<boolean>(false);
  const shootFish = (fishName: string, maxMult: number) => {
    const amt = Number(customBetInput) || betAmount;
    if (!game || !currentUser || currentUser.balance < amt) {
      alert('Insufficient balance!');
      return;
    }

    setFishingShooting(true);
    placeBet(`${game.title} Shot (${fishName})`, amt, 0);

    setTimeout(() => {
      setFishingShooting(false);
      const isCaught = Math.random() < 0.52; // 52% catch rate
      if (isCaught) {
        const mult = Number((1.5 + Math.random() * (maxMult - 1.5)).toFixed(1));
        const payout = Math.floor(amt * mult);
        manualCreditUser(currentUser.id, payout, `Caught ${fishName}`);
        setResultModal({
          isWin: true,
          title: `🎯 CAUGHT ${fishName.toUpperCase()}!`,
          subtitle: `Cannon hit successful! Multiplier: ${mult}x`,
          amount: payout
        });
      } else {
        setResultModal({
          isWin: false,
          title: `🌊 ${fishName.toUpperCase()} ESCAPED!`,
          subtitle: `Missed shot! Fire cannon again.`
        });
      }
    }, 1000);
  };

  // ----------------------------------------------------
  // SV388 LIVE COCKFIGHT ARENA LOGIC
  // ----------------------------------------------------
  const [cockfightBattle, setCockfightBattle] = useState<boolean>(false);
  const playCockfight = (selection: 'MERON' | 'WALA' | 'DRAW') => {
    const amt = Number(customBetInput) || betAmount;
    if (!game || !currentUser || currentUser.balance < amt) {
      alert('Insufficient balance!');
      return;
    }

    setCockfightBattle(true);
    placeBet(`${game.title} (${selection})`, amt, 0);

    setTimeout(() => {
      setCockfightBattle(false);
      const res = Math.random();
      const winner: 'MERON' | 'WALA' | 'DRAW' = res < 0.47 ? 'MERON' : res < 0.94 ? 'WALA' : 'DRAW';

      const isWin = selection === winner;
      const odds = selection === 'DRAW' ? 8.0 : 1.95;

      if (isWin) {
        const payout = Math.floor(amt * odds);
        manualCreditUser(currentUser.id, payout, `Cockfight Won (${winner})`);
        setResultModal({
          isWin: true,
          title: `🐓 ARENA VICTORY: ${winner}!`,
          subtitle: `Rooster ${winner} won the fight!`,
          amount: payout
        });
      } else {
        setResultModal({
          isWin: false,
          title: '💔 COCKFIGHT LOST!',
          subtitle: `Winning Rooster was ${winner}. Selected: ${selection}`
        });
      }
    }, 1800);
  };

  // ----------------------------------------------------
  // MARBLES RACE ARCADE LOGIC
  // ----------------------------------------------------
  const [marblesRacing, setMarblesRacing] = useState<boolean>(false);
  const playMarbles = (selection: 'RED' | 'BLUE' | 'GREEN' | 'GOLD') => {
    const amt = Number(customBetInput) || betAmount;
    if (!game || !currentUser || currentUser.balance < amt) {
      alert('Insufficient balance!');
      return;
    }

    setMarblesRacing(true);
    placeBet(`${game.title} Marble (${selection})`, amt, 0);

    setTimeout(() => {
      setMarblesRacing(false);
      const marbles = ['RED', 'BLUE', 'GREEN', 'GOLD'];
      const winner = marbles[Math.floor(Math.random() * marbles.length)];

      const isWin = selection === winner;
      const odds = winner === 'GOLD' ? 5.0 : 3.5;

      if (isWin) {
        const payout = Math.floor(amt * odds);
        manualCreditUser(currentUser.id, payout, `Marbles Won (${winner})`);
        setResultModal({
          isWin: true,
          title: `🔮 MARBLE RACE WINNER: ${winner}!`,
          subtitle: `1st Place: ${winner} Marble`,
          amount: payout
        });
      } else {
        setResultModal({
          isWin: false,
          title: '💔 MARBLE RACE LOST!',
          subtitle: `1st Place Marble was ${winner}. Selected: ${selection}`
        });
      }
    }, 1600);
  };

  if (!game) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-cyan-500/20 text-cyan-300 font-bold text-[10px] px-2 py-0.5 rounded border border-cyan-500/30">
              {game.provider}
            </span>
            <h2 className="font-extrabold text-sm sm:text-base text-slate-100">{game.title}</h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-900 border border-slate-700 px-3 py-1 rounded-xl text-xs font-bold text-emerald-400">
              Bal: {currencySign}{currentUser?.balance.toLocaleString() || '0'}
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Custom Bet Amount Selector Bar */}
        <div className="bg-slate-950/80 px-4 py-2 border-b border-slate-800 flex items-center justify-between gap-2 overflow-x-auto">
          <span className="text-xs font-bold text-slate-400 shrink-0">Bet Amount:</span>
          <div className="flex items-center gap-1.5 shrink-0">
            {[10, 50, 100, 500, 1000, 5000].map((amt) => (
              <button
                key={amt}
                onClick={() => {
                  setBetAmount(amt);
                  setCustomBetInput(amt.toString());
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  Number(customBetInput) === amt
                    ? 'bg-amber-500 text-slate-950 font-black shadow'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {currencySign}{amt}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 min-w-[100px]">
            <span className="text-[10px] text-slate-500 font-bold">Qty:</span>
            <input
              type="number"
              value={customBetInput}
              onChange={(e) => setCustomBetInput(e.target.value)}
              className="w-20 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-400"
              placeholder="Amount"
            />
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 overflow-y-auto flex-1 bg-[#12141a]">
          {/* AVIATOR AUTOMATED LIVE ENGINE */}
          {game.gameType === 'aviator' && (
            <div className="flex flex-col gap-4">
              {/* Recent Crashes bar */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
                <span className="text-[10px] font-mono text-slate-500 shrink-0">HISTORY:</span>
                {recentCrashHistory.map((h, i) => (
                  <span
                    key={i}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${
                      h >= 2.0 ? 'bg-purple-950 text-purple-300 border border-purple-800' : 'bg-slate-800 text-cyan-300'
                    }`}
                  >
                    {h.toFixed(2)}x
                  </span>
                ))}
              </div>

              {/* Main Flight Canvas */}
              <div className="relative aspect-video bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950/40 rounded-2xl border border-slate-800 flex flex-col items-center justify-center overflow-hidden p-4 shadow-inner">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />

                {aviatorStage === 'waiting' && (
                  <div className="text-center space-y-2 z-10">
                    <span className="text-xs text-amber-400 font-bold uppercase tracking-wider animate-pulse">
                      WAITING FOR NEXT ROUND...
                    </span>
                    <div className="text-3xl font-black text-slate-100 font-mono">
                      {aviatorCountdown}s
                    </div>
                  </div>
                )}

                {aviatorStage === 'flying' && (
                  <div className="text-center z-10">
                    <Plane className="w-12 h-12 text-rose-500 animate-bounce transition-all transform hover:rotate-12 mx-auto mb-2" />
                    <div className="text-4xl sm:text-6xl font-black text-silver-shiny tracking-tight">
                      {multiplier.toFixed(2)}x
                    </div>
                  </div>
                )}

                {aviatorStage === 'crashed' && (
                  <div className="text-center z-10">
                    <span className="text-rose-500 font-black text-xl sm:text-2xl uppercase tracking-widest animate-pulse">
                      FLEW AWAY!
                    </span>
                    <div className="text-2xl font-mono text-slate-400 font-bold mt-1">
                      @{crashPoint.toFixed(2)}x
                    </div>
                  </div>
                )}

                {cashedMultiplier && (
                  <div className="bg-emerald-950/90 border border-emerald-500 text-emerald-300 text-sm font-extrabold px-4 py-1.5 rounded-full mt-2 animate-bounce flex items-center gap-1 z-20">
                    <Zap className="w-4 h-4 fill-emerald-300" />
                    CASHED OUT AT {cashedMultiplier.toFixed(2)}x (+{currencySign}{(betPlacedAmount * cashedMultiplier).toFixed(0)})
                  </div>
                )}
              </div>

              {/* Bet Controls */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-xs text-slate-400">
                  Current Bet: <strong className="text-amber-300 font-mono">{currencySign}{customBetInput}</strong>
                </div>

                {aviatorStage === 'flying' && userBetPlaced && !cashedMultiplier ? (
                  <button
                    onClick={handleAviatorCashout}
                    className="w-full sm:w-56 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm py-3.5 rounded-xl shadow-lg animate-pulse cursor-pointer"
                  >
                    CASH OUT ({currencySign}{(betPlacedAmount * multiplier).toFixed(0)})
                  </button>
                ) : (
                  <button
                    onClick={handleAviatorBet}
                    disabled={userBetPlaced}
                    className={`w-full sm:w-56 font-black text-sm py-3.5 rounded-xl shadow-lg transition-all cursor-pointer ${
                      userBetPlaced
                        ? 'bg-slate-800 text-amber-400 border border-amber-500/30'
                        : 'bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white'
                    }`}
                  >
                    {userBetPlaced ? 'BET LOCKED FOR ROUND ✓' : `BET NEXT ROUND (${currencySign}${customBetInput})`}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* MINES GAME */}
          {game.gameType === 'mines' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div>
                  <span className="text-xs text-slate-400 font-medium">Next Multiplier</span>
                  <div className="text-lg font-black text-amber-400">{minesMultiplier}x</div>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-medium">Potential Win</span>
                  <div className="text-lg font-black text-emerald-400">
                    {currencySign}{((Number(customBetInput) || betAmount) * minesMultiplier).toFixed(0)}
                  </div>
                </div>
                {minesGameActive && (
                  <button
                    onClick={cashoutMines}
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl shadow cursor-pointer"
                  >
                    Cash Out
                  </button>
                )}
              </div>

              {/* 5x5 Grid */}
              <div className="grid grid-cols-5 gap-2 max-w-sm mx-auto aspect-square w-full p-2 bg-slate-950 rounded-2xl border border-slate-800">
                {Array.from({ length: 25 }).map((_, idx) => {
                  const isMine = mines.includes(idx);
                  const isRev = revealed[idx];

                  return (
                    <button
                      key={idx}
                      onClick={() => clickMinesTile(idx)}
                      disabled={!minesGameActive || isRev}
                      className={`rounded-xl font-bold flex items-center justify-center transition-all ${
                        isRev
                          ? isMine
                            ? 'bg-rose-600/90 text-white shadow-inner scale-95'
                            : 'bg-emerald-600/90 text-white shadow-inner scale-95'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/80 active:scale-95 cursor-pointer'
                      }`}
                    >
                      {isRev ? (
                        isMine ? <Bomb className="w-5 h-5 animate-bounce" /> : <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
                      ) : (
                        '?'
                      )}
                    </button>
                  );
                })}
              </div>

              {!minesGameActive && (
                <button
                  onClick={startMinesGame}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold py-3 rounded-xl shadow-lg cursor-pointer"
                >
                  {minesGameOver ? 'TRY AGAIN' : 'START MINES BET'} ({currencySign}{customBetInput})
                </button>
              )}
            </div>
          )}

          {/* WINGO COLOR & NUMBER PREDICTION WITH FULL MARKET & USER BET HISTORY */}
          {game.gameType === 'wingo' && (
            <div className="flex flex-col gap-4">
              {/* Market Selector Tabs (30s, 1Min, 3Min, 5Min) */}
              <div className="bg-slate-950 p-1.5 rounded-2xl border border-slate-800 grid grid-cols-4 gap-1.5">
                {[
                  { id: '30s', label: '30 Sec', icon: '⚡' },
                  { id: '1min', label: '1 Min', icon: '⏱️' },
                  { id: '3min', label: '3 Min', icon: '⏳' },
                  { id: '5min', label: '5 Min', icon: '⌛' }
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => handleMarketChange(m.id as any)}
                    className={`py-2 rounded-xl font-black text-xs transition-all cursor-pointer flex flex-col items-center gap-0.5 ${
                      wingoMarket === m.id
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-lg scale-102'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                    }`}
                  >
                    <span className="text-[10px]">{m.icon} WinGO</span>
                    <span className="text-xs font-mono font-black">{m.label}</span>
                  </button>
                ))}
              </div>

              {/* Navigation Sub-Tabs: Betting Arena vs Draw Trends vs My History */}
              <div className="bg-slate-950 p-1 rounded-2xl border border-slate-800 grid grid-cols-3 gap-1">
                <button
                  onClick={() => setWingoSubTab('betting')}
                  className={`py-2 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    wingoSubTab === 'betting'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>🎮 Bet Arena</span>
                </button>
                <button
                  onClick={() => setWingoSubTab('gameHistory')}
                  className={`py-2 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1 cursor-pointer ${
                    wingoSubTab === 'gameHistory'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>📊 Draw Trends</span>
                </button>
                <button
                  onClick={() => setWingoSubTab('myHistory')}
                  className={`py-2 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    wingoSubTab === 'myHistory'
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-md'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>📜 My History</span>
                  {wingoMyHistory.length > 0 && (
                    <span className="bg-amber-400 text-slate-950 font-black text-[10px] px-1.5 py-0.2 rounded-full">
                      {wingoMyHistory.length}
                    </span>
                  )}
                </button>
              </div>

              {/* SUB TAB 1: BETTING ARENA */}
              {wingoSubTab === 'betting' && (
                <div className="space-y-4">
                  {/* Period & Timer Header */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                        WinGo {wingoMarket === '30s' ? '30 Sec' : wingoMarket === '1min' ? '1 Min' : wingoMarket === '3min' ? '3 Min' : '5 Min'} Market
                      </span>
                      <div className="text-sm font-black text-amber-300 font-mono">Period: {currentPeriod}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-400 font-medium">Time Remaining</span>
                      <div className={`text-2xl font-black font-mono transition-colors ${
                        wingoTimer <= 5 ? 'text-rose-500 animate-pulse' : 'text-cyan-400'
                      }`}>
                        {wingoTimer}s
                      </div>
                    </div>
                  </div>

                  {/* Last 5 Seconds Locked Notice */}
                  {wingoTimer <= 5 && (
                    <div className="bg-rose-950/90 border-2 border-rose-500/80 p-3 rounded-xl flex items-center gap-2.5 shadow-lg animate-pulse">
                      <Clock className="w-5 h-5 text-rose-400 shrink-0" />
                      <div>
                        <div className="text-xs font-black text-rose-200 uppercase">
                          BETTING CLOSED (LAST 5 SECONDS)
                        </div>
                        <div className="text-[11px] text-rose-300/80">
                          Calculations in progress... New bets available next period in {wingoTimer}s.
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Active Bets List Banner for Current Period */}
                  {activeWingoBets.length > 0 && (
                    <div className="bg-amber-950/80 border border-amber-500/60 p-3 rounded-xl flex flex-col gap-1.5 shadow-lg">
                      <div className="flex items-center justify-between text-xs font-black text-amber-300 uppercase">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Active Bets for Period {currentPeriod}:
                        </span>
                        <span className="text-[10px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded font-extrabold">
                          {activeWingoBets.length} Bet{activeWingoBets.length > 1 ? 's' : ''} Placed
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {activeWingoBets.map((b) => (
                          <span
                            key={b.id}
                            className="bg-slate-900 border border-amber-500/40 text-amber-200 text-[11px] font-mono px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 shadow-sm"
                          >
                            Target: <strong className="text-white uppercase font-extrabold">{b.type}</strong> ({currencySign}{b.amount})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Color Options */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      disabled={wingoTimer <= 5}
                      onClick={() => setSelectedBetType('green')}
                      className={`py-3 rounded-xl font-black text-xs flex flex-col items-center gap-0.5 transition-all ${
                        wingoTimer <= 5
                          ? 'opacity-40 cursor-not-allowed bg-slate-900 text-slate-500'
                          : selectedBetType === 'green'
                          ? 'bg-emerald-500 text-slate-950 ring-4 ring-emerald-300 scale-105 cursor-pointer'
                          : 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 cursor-pointer'
                      }`}
                    >
                      <span>GREEN</span>
                      <span className="text-[9px] opacity-80">2.0x</span>
                    </button>

                    <button
                      disabled={wingoTimer <= 5}
                      onClick={() => setSelectedBetType('violet')}
                      className={`py-3 rounded-xl font-black text-xs flex flex-col items-center gap-0.5 transition-all ${
                        wingoTimer <= 5
                          ? 'opacity-40 cursor-not-allowed bg-slate-900 text-slate-500'
                          : selectedBetType === 'violet'
                          ? 'bg-purple-500 text-white ring-4 ring-purple-300 scale-105 cursor-pointer'
                          : 'bg-purple-950/80 hover:bg-purple-900 text-purple-300 border border-purple-800 cursor-pointer'
                      }`}
                    >
                      <span>VIOLET</span>
                      <span className="text-[9px] opacity-80">4.5x</span>
                    </button>

                    <button
                      disabled={wingoTimer <= 5}
                      onClick={() => setSelectedBetType('red')}
                      className={`py-3 rounded-xl font-black text-xs flex flex-col items-center gap-0.5 transition-all ${
                        wingoTimer <= 5
                          ? 'opacity-40 cursor-not-allowed bg-slate-900 text-slate-500'
                          : selectedBetType === 'red'
                          ? 'bg-rose-600 text-white ring-4 ring-rose-300 scale-105 cursor-pointer'
                          : 'bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-800 cursor-pointer'
                      }`}
                    >
                      <span>RED</span>
                      <span className="text-[9px] opacity-80">2.0x</span>
                    </button>
                  </div>

                  {/* Numbers 0-9 Grid */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400">Select Number (9x Payout):</label>
                    <div className="grid grid-cols-5 gap-2">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                        const isSelected = selectedBetType === num.toString();
                        const isEven = num % 2 === 0;
                        const bgClass =
                          num === 0
                            ? 'bg-gradient-to-br from-rose-600 to-purple-600 text-white'
                            : num === 5
                            ? 'bg-gradient-to-br from-emerald-600 to-purple-600 text-white'
                            : isEven
                            ? 'bg-rose-900/60 text-rose-200 border border-rose-800/80'
                            : 'bg-emerald-900/60 text-emerald-200 border border-emerald-800/80';

                        return (
                          <button
                            key={num}
                            disabled={wingoTimer <= 5}
                            onClick={() => setSelectedBetType(num.toString())}
                            className={`py-2 rounded-xl font-black text-base transition-all ${
                              wingoTimer <= 5
                                ? 'opacity-40 cursor-not-allowed bg-slate-900 text-slate-600'
                                : `${bgClass} cursor-pointer ${
                                    isSelected ? 'ring-4 ring-amber-400 scale-110 shadow-lg' : 'hover:scale-105'
                                  }`
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Big / Small Selection */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      disabled={wingoTimer <= 5}
                      onClick={() => setSelectedBetType('BIG')}
                      className={`py-3 rounded-xl font-black text-xs flex flex-col items-center gap-0.5 transition-all ${
                        wingoTimer <= 5
                          ? 'opacity-40 cursor-not-allowed bg-slate-900 text-slate-500'
                          : selectedBetType === 'BIG'
                          ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-300 cursor-pointer'
                          : 'bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 cursor-pointer'
                      }`}
                    >
                      <span>BIG (5-9)</span>
                      <span className="text-[9px] opacity-80">2.0x Payout</span>
                    </button>

                    <button
                      disabled={wingoTimer <= 5}
                      onClick={() => setSelectedBetType('SMALL')}
                      className={`py-3 rounded-xl font-black text-xs flex flex-col items-center gap-0.5 transition-all ${
                        wingoTimer <= 5
                          ? 'opacity-40 cursor-not-allowed bg-slate-900 text-slate-500'
                          : selectedBetType === 'SMALL'
                          ? 'bg-cyan-500 text-slate-950 ring-4 ring-cyan-300 cursor-pointer'
                          : 'bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 cursor-pointer'
                      }`}
                    >
                      <span>SMALL (0-4)</span>
                      <span className="text-[9px] opacity-80">2.0x Payout</span>
                    </button>
                  </div>

                  {/* Prominent Direct Bet Amount Input & Confirm Bar */}
                  <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold text-amber-300 flex items-center gap-1">
                        <DollarSign className="w-4 h-4" /> Enter Bet Amount:
                      </label>
                      <div className="flex items-center gap-1">
                        {[100, 500, 1000, 5000].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            disabled={wingoTimer <= 5}
                            onClick={() => {
                              setBetAmount(amt);
                              setCustomBetInput(amt.toString());
                            }}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              wingoTimer <= 5
                                ? 'opacity-40 cursor-not-allowed bg-slate-900 text-slate-600'
                                : Number(customBetInput) === amt
                                ? 'bg-amber-500 text-slate-950 cursor-pointer'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer'
                            }`}
                          >
                            +{amt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-black text-amber-400">
                          {currencySign}
                        </span>
                        <input
                          type="number"
                          disabled={wingoTimer <= 5}
                          value={customBetInput}
                          onChange={(e) => setCustomBetInput(e.target.value)}
                          className={`w-full bg-slate-900 border-2 rounded-xl pl-8 pr-3 py-2 text-base font-mono font-black focus:outline-none ${
                            wingoTimer <= 5
                              ? 'border-slate-800 text-slate-500 cursor-not-allowed'
                              : 'border-amber-500/50 focus:border-amber-400 text-amber-300'
                          }`}
                          placeholder="Enter Bet Amount"
                        />
                      </div>

                      <button
                        disabled={wingoTimer <= 5}
                        onClick={confirmWingoBet}
                        className={`font-black text-xs px-6 py-3 rounded-xl shadow-lg transition-transform shrink-0 ${
                          wingoTimer <= 5
                            ? 'bg-rose-950/80 text-rose-400 border border-rose-800/80 cursor-not-allowed'
                            : 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 hover:scale-105 cursor-pointer'
                        }`}
                        id="confirm-wingo-bet-btn"
                      >
                        {wingoTimer <= 5 ? 'CLOSED (LAST 5S)' : 'CONFIRM BET'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB TAB 2: DRAW TRENDS */}
              {wingoSubTab === 'gameHistory' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      <span>WinGo Period Draw History</span>
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30 font-bold">
                        100 Recent Draws
                      </span>
                    </h3>
                    <span className="text-[10px] text-cyan-400 font-mono font-bold">
                      Page {historyPage} of {Math.ceil(wingoHistory.length / 10)}
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[9px] sticky top-0">
                        <tr>
                          <th className="p-2.5">Period ID</th>
                          <th className="p-2.5">Number</th>
                          <th className="p-2.5">Big / Small</th>
                          <th className="p-2.5 text-right">Color Result</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 bg-slate-900/60 font-mono">
                        {wingoHistory
                          .slice((historyPage - 1) * 10, historyPage * 10)
                          .map((item, idx) => (
                            <tr key={idx} className="hover:bg-slate-800/40">
                              <td className="p-2.5 text-slate-400 font-bold">{item.period}</td>
                              <td className="p-2.5 font-black text-slate-100 text-sm">{item.number}</td>
                              <td className="p-2.5">
                                <span
                                  className={`px-2 py-0.5 rounded text-[9px] font-extrabold ${
                                    item.bigSmall === 'BIG'
                                      ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                      : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                                  }`}
                                >
                                  {item.bigSmall}
                                </span>
                              </td>
                              <td className="p-2.5 text-right">
                                <span
                                  className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                                    item.color === 'green'
                                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                      : item.color === 'red'
                                      ? 'bg-rose-950 text-rose-300 border border-rose-800'
                                      : 'bg-purple-950 text-purple-300 border border-purple-800'
                                  }`}
                                >
                                  {item.color}
                                </span>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>

                  {/* 100 Records Pagination Bar */}
                  <div className="flex items-center justify-between gap-2 pt-1 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <button
                      disabled={historyPage <= 1}
                      onClick={() => setHistoryPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold text-slate-300 transition-colors cursor-pointer"
                    >
                      ← Prev
                    </button>

                    <div className="flex items-center gap-1 overflow-x-auto max-w-[220px] no-scrollbar py-1">
                      {Array.from({ length: Math.ceil(wingoHistory.length / 10) }).map((_, pIdx) => {
                        const pageNum = pIdx + 1;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setHistoryPage(pageNum)}
                            className={`w-7 h-7 rounded-lg text-xs font-black shrink-0 transition-all cursor-pointer ${
                              historyPage === pageNum
                                ? 'bg-amber-500 text-slate-950 shadow-md scale-105'
                                : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      disabled={historyPage >= Math.ceil(wingoHistory.length / 10)}
                      onClick={() => setHistoryPage((p) => Math.min(Math.ceil(wingoHistory.length / 10), p + 1))}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold text-slate-300 transition-colors cursor-pointer"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}

              {/* SUB TAB 3: MY BET HISTORY (WIN / LOSS RECORDS) */}
              {wingoSubTab === 'myHistory' && (
                <div className="space-y-4">
                  {/* Summary Bar */}
                  <div className="grid grid-cols-3 gap-2 bg-slate-950 p-3 rounded-2xl border border-slate-800 text-center">
                    <div className="bg-slate-900 p-2 rounded-xl">
                      <span className="text-[10px] text-slate-400 font-bold block">Total Bets</span>
                      <span className="text-sm font-black text-amber-300 font-mono">{wingoMyHistory.length}</span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-xl">
                      <span className="text-[10px] text-slate-400 font-bold block">Wins</span>
                      <span className="text-sm font-black text-emerald-400 font-mono">
                        {wingoMyHistory.filter((h) => h.status === 'WIN').length}
                      </span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-xl">
                      <span className="text-[10px] text-slate-400 font-bold block">Losses</span>
                      <span className="text-sm font-black text-rose-400 font-mono">
                        {wingoMyHistory.filter((h) => h.status === 'LOSS').length}
                      </span>
                    </div>
                  </div>

                  {/* List of My History Records */}
                  {wingoMyHistory.length === 0 ? (
                    <div className="bg-slate-950 p-8 rounded-2xl border border-slate-800 text-center space-y-2">
                      <History className="w-10 h-10 text-slate-600 mx-auto" />
                      <h4 className="text-sm font-bold text-slate-300">No WinGO Bet Records Yet</h4>
                      <p className="text-xs text-slate-500">
                        Place a bet in the Bet Arena. Once the period timer completes, your win or loss results will appear here automatically.
                      </p>
                      <button
                        onClick={() => setWingoSubTab('betting')}
                        className="mt-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs px-4 py-2 rounded-xl"
                      >
                        Go to Bet Arena
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                      {wingoMyHistory.map((rec) => (
                        <div
                          key={rec.id}
                          className={`bg-slate-950 p-3 rounded-2xl border transition-all flex items-center justify-between gap-2 ${
                            rec.status === 'WIN'
                              ? 'border-emerald-500/50 bg-emerald-950/20 shadow-sm'
                              : 'border-rose-500/40 bg-rose-950/20'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-mono font-black text-amber-300">
                                Period: {rec.period}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">{rec.timestamp}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-slate-300 font-medium">
                                My Pick: <strong className="text-white uppercase font-black">{rec.target}</strong> ({currencySign}{rec.betAmount})
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Draw Result: <strong className="text-slate-200">{rec.drawNum}</strong> ({rec.drawColor.toUpperCase()} | {rec.drawBigSmall})
                            </div>
                          </div>

                          <div className="text-right">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-black uppercase inline-flex items-center gap-1 shadow-sm ${
                                rec.status === 'WIN'
                                  ? 'bg-emerald-500 text-slate-950 border border-emerald-300'
                                  : 'bg-rose-950 text-rose-300 border border-rose-800'
                              }`}
                            >
                              {rec.status === 'WIN' ? `WIN (+${currencySign}${rec.payout})` : `LOSS (-${currencySign}${rec.betAmount})`}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* FORTUNE GEMS SLOTS */}
          {game.gameType === 'slots' && (
            <div className="flex flex-col items-center gap-4">
              <div className="bg-slate-950 p-6 rounded-2xl border-2 border-amber-500/40 w-full max-w-sm flex items-center justify-center gap-4 shadow-2xl">
                {slotReels.map((symbol, i) => (
                  <div
                    key={i}
                    className={`w-20 h-24 bg-slate-900 rounded-xl border border-slate-700 flex items-center justify-center text-4xl shadow-inner ${
                      slotSpinning ? 'animate-pulse scale-95' : ''
                    }`}
                  >
                    {symbol}
                  </div>
                ))}
              </div>

              {slotWinMessage && (
                <div className="bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-sm font-extrabold px-4 py-2 rounded-xl animate-bounce text-center">
                  {slotWinMessage}
                </div>
              )}

              <button
                onClick={spinSlot}
                disabled={slotSpinning}
                className="w-full max-w-sm bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-lg py-3.5 rounded-xl shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
              >
                <RotateCw className={`w-5 h-5 ${slotSpinning ? 'animate-spin' : ''}`} />
                <span>{slotSpinning ? 'SPINNING...' : `SPIN SLOT (${currencySign}${customBetInput})`}</span>
              </button>
            </div>
          )}

          {/* LIVE SPORTS & ESPORTS */}
          {game.gameType === 'sports' && (
            <div className="flex flex-col gap-4">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs text-slate-400 font-bold">
                  <span className="flex items-center gap-1.5"><Trophy className="w-4 h-4 text-amber-400" /> LIVE MATCH ARENA</span>
                  <span className="text-emerald-400 animate-pulse font-mono">LIVE • 2ND HALF</span>
                </div>
                
                <div className="py-4 text-center">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{game.title}</div>
                  <div className="flex items-center justify-center gap-4 mt-2">
                    <span className="text-sm font-extrabold text-slate-100">BANGLADESH / HOME</span>
                    <span className="bg-amber-500/20 text-amber-300 px-3 py-1 rounded-xl font-black text-sm border border-amber-500/30">VS</span>
                    <span className="text-sm font-extrabold text-slate-100">INDIA / AWAY</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-2">
                  <button
                    disabled={sportsBetting}
                    onClick={() => playSportsBet('BAN vs IND', 'Home Win', 1.95)}
                    className="bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/50 p-3 rounded-xl flex flex-col items-center gap-1 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <span className="text-[11px] font-bold text-slate-300">HOME WIN</span>
                    <span className="text-sm font-black text-emerald-400">1.95x</span>
                  </button>
                  <button
                    disabled={sportsBetting}
                    onClick={() => playSportsBet('BAN vs IND', 'Draw Match', 3.40)}
                    className="bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/50 p-3 rounded-xl flex flex-col items-center gap-1 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <span className="text-[11px] font-bold text-slate-300">DRAW</span>
                    <span className="text-sm font-black text-amber-400">3.40x</span>
                  </button>
                  <button
                    disabled={sportsBetting}
                    onClick={() => playSportsBet('BAN vs IND', 'Away Win', 2.10)}
                    className="bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/50 p-3 rounded-xl flex flex-col items-center gap-1 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <span className="text-[11px] font-bold text-slate-300">AWAY WIN</span>
                    <span className="text-sm font-black text-emerald-400">2.10x</span>
                  </button>
                </div>
              </div>

              {sportsBetting && (
                <div className="bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 p-3 rounded-xl text-center font-bold text-xs animate-pulse flex items-center justify-center gap-2">
                  <Clock className="w-4 h-4 animate-spin" /> Placing sports bet & matching live ticket odds...
                </div>
              )}
            </div>
          )}

          {/* LIVE BACCARAT */}
          {game.gameType === 'live' && (
            <div className="flex flex-col gap-4 text-center">
              <div className="bg-gradient-to-b from-slate-950 to-emerald-950/40 p-5 rounded-2xl border border-emerald-500/30">
                <div className="text-xs font-black text-emerald-400 tracking-widest uppercase mb-1">LIVE DEALER BACCARAT TABLE</div>
                <div className="text-xs text-slate-400 mb-4">Select Player, Banker, or Tie to place your bet</div>

                <div className="grid grid-cols-3 gap-3">
                  <button
                    disabled={baccaratDealing}
                    onClick={() => playBaccarat('Player')}
                    className="bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/50 p-4 rounded-2xl flex flex-col items-center gap-1 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <span className="text-xs font-extrabold text-blue-300">PLAYER</span>
                    <span className="text-base font-black text-white">2.0x</span>
                  </button>
                  <button
                    disabled={baccaratDealing}
                    onClick={() => playBaccarat('Tie')}
                    className="bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/50 p-4 rounded-2xl flex flex-col items-center gap-1 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <span className="text-xs font-extrabold text-emerald-300">TIE</span>
                    <span className="text-base font-black text-amber-300">8.0x</span>
                  </button>
                  <button
                    disabled={baccaratDealing}
                    onClick={() => playBaccarat('Banker')}
                    className="bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/50 p-4 rounded-2xl flex flex-col items-center gap-1 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    <span className="text-xs font-extrabold text-rose-300">BANKER</span>
                    <span className="text-base font-black text-white">1.95x</span>
                  </button>
                </div>
              </div>

              {baccaratDealing && (
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-amber-300 font-bold text-xs animate-bounce flex items-center justify-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400 animate-spin" /> Live Dealer is dealing Player and Banker cards...
                </div>
              )}
            </div>
          )}

          {/* LIVE ROULETTE */}
          {game.gameType === 'roulette' && (
            <div className="flex flex-col gap-4 text-center">
              <div className="bg-slate-950 p-5 rounded-2xl border border-amber-500/30 flex flex-col items-center gap-4">
                <div className="w-24 h-24 rounded-full border-4 border-amber-400/80 bg-gradient-to-tr from-rose-900 via-slate-900 to-slate-950 flex items-center justify-center text-2xl shadow-2xl relative overflow-hidden">
                  <span className={`font-black ${rouletteSpinning ? 'animate-spin' : ''}`}>🎡</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 w-full">
                  <button
                    disabled={rouletteSpinning}
                    onClick={() => playRoulette('RED')}
                    className="bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/50 p-3 rounded-xl text-rose-300 font-black text-xs cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    RED (2.0x)
                  </button>
                  <button
                    disabled={rouletteSpinning}
                    onClick={() => playRoulette('BLACK')}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-600 p-3 rounded-xl text-slate-200 font-black text-xs cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    BLACK (2.0x)
                  </button>
                  <button
                    disabled={rouletteSpinning}
                    onClick={() => playRoulette('GREEN (0)')}
                    className="bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/50 p-3 rounded-xl text-emerald-300 font-black text-xs cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    GREEN 0 (36x)
                  </button>
                  <button
                    disabled={rouletteSpinning}
                    onClick={() => playRoulette('EVEN')}
                    className="bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/50 p-3 rounded-xl text-cyan-300 font-black text-xs cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    EVEN (2.0x)
                  </button>
                  <button
                    disabled={rouletteSpinning}
                    onClick={() => playRoulette('ODD')}
                    className="bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/50 p-3 rounded-xl text-amber-300 font-black text-xs cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    ODD (2.0x)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* EVOLUTION CRAZY TIME */}
          {game.gameType === 'crazytime' && (
            <div className="flex flex-col gap-4 text-center">
              <div className="bg-gradient-to-b from-purple-950/60 to-slate-950 p-5 rounded-2xl border border-purple-500/40">
                <div className="text-xs font-black text-purple-300 tracking-widest uppercase mb-2">EVOLUTION CRAZY TIME WHEEL</div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: '1X', label: '1X', mult: '2.0x', color: 'bg-blue-600/20 text-blue-300 border-blue-500/50' },
                    { id: '2X', label: '2X', mult: '3.0x', color: 'bg-emerald-600/20 text-emerald-300 border-emerald-500/50' },
                    { id: '5X', label: '5X', mult: '6.0x', color: 'bg-amber-600/20 text-amber-300 border-amber-500/50' },
                    { id: '10X', label: '10X', mult: '11.0x', color: 'bg-rose-600/20 text-rose-300 border-rose-500/50' },
                    { id: 'COIN FLIP', label: 'COIN FLIP', mult: '25x', color: 'bg-cyan-600/20 text-cyan-300 border-cyan-500/50' },
                    { id: 'PACHINKO', label: 'PACHINKO', mult: '35x', color: 'bg-fuchsia-600/20 text-fuchsia-300 border-fuchsia-500/50' },
                    { id: 'CRAZY TIME', label: 'CRAZY TIME', mult: '50x', color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50 font-black' }
                  ].map((seg) => (
                    <button
                      key={seg.id}
                      disabled={crazySpinning}
                      onClick={() => playCrazyTime(seg.id as any)}
                      className={`p-3 rounded-xl border flex flex-col items-center gap-0.5 cursor-pointer transition-all active:scale-95 disabled:opacity-50 ${seg.color}`}
                    >
                      <span className="text-xs font-black">{seg.label}</span>
                      <span className="text-[10px] opacity-80">{seg.mult}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* DRAGON TIGER & CARDS */}
          {game.gameType === 'cards' && (
            <div className="flex flex-col gap-4 text-center">
              <div className="bg-slate-950 p-5 rounded-2xl border border-amber-500/30">
                <div className="text-xs font-black text-amber-300 tracking-widest uppercase mb-3">DRAGON TIGER CARD ARENA</div>

                <div className="grid grid-cols-3 gap-3">
                  <button
                    disabled={cardDealing}
                    onClick={() => playDragonTiger('Dragon')}
                    className="bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/50 p-4 rounded-2xl flex flex-col items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <span className="text-xs font-extrabold text-rose-300">🐉 DRAGON</span>
                    <span className="text-sm font-black text-white">2.0x</span>
                  </button>
                  <button
                    disabled={cardDealing}
                    onClick={() => playDragonTiger('Tie')}
                    className="bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/50 p-4 rounded-2xl flex flex-col items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <span className="text-xs font-extrabold text-emerald-300">TIE</span>
                    <span className="text-sm font-black text-amber-300">11.0x</span>
                  </button>
                  <button
                    disabled={cardDealing}
                    onClick={() => playDragonTiger('Tiger')}
                    className="bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/50 p-4 rounded-2xl flex flex-col items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <span className="text-xs font-extrabold text-amber-300">🐯 TIGER</span>
                    <span className="text-sm font-black text-white">2.0x</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* OCEAN FISHING JOY CANNON */}
          {game.gameType === 'fishing' && (
            <div className="flex flex-col gap-4 text-center">
              <div className="bg-gradient-to-b from-cyan-950/80 to-slate-950 p-5 rounded-2xl border border-cyan-500/40">
                <div className="text-xs font-black text-cyan-300 tracking-widest uppercase mb-3 flex items-center justify-center gap-1.5">
                  <Crosshair className="w-4 h-4 text-cyan-400" /> OCEAN FISHING CANNON ARENA
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { name: 'Golden Dragon', mult: 30, icon: '🐲', color: 'border-amber-500/50 text-amber-300 bg-amber-500/10' },
                    { name: 'Mega Shark', mult: 15, icon: '🦈', color: 'border-cyan-500/50 text-cyan-300 bg-cyan-500/10' },
                    { name: 'Clownfish', mult: 5, icon: '🐠', color: 'border-orange-500/50 text-orange-300 bg-orange-500/10' },
                    { name: 'Jellyfish', mult: 2.5, icon: '🪼', color: 'border-purple-500/50 text-purple-300 bg-purple-500/10' }
                  ].map((f) => (
                    <button
                      key={f.name}
                      disabled={fishingShooting}
                      onClick={() => shootFish(f.name, f.mult)}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all active:scale-95 disabled:opacity-50 ${f.color}`}
                    >
                      <span className="text-base">{f.icon} {f.name}</span>
                      <span className="text-xs font-black">Up to {f.mult}x</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SV388 COCKFIGHT ARENA */}
          {game.gameType === 'cockfight' && (
            <div className="flex flex-col gap-4 text-center">
              <div className="bg-slate-950 p-5 rounded-2xl border border-rose-500/40">
                <div className="text-xs font-black text-rose-400 tracking-widest uppercase mb-3 flex items-center justify-center gap-1.5">
                  <Swords className="w-4 h-4 text-rose-500" /> SV388 LIVE COCKFIGHT ARENA
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <button
                    disabled={cockfightBattle}
                    onClick={() => playCockfight('MERON')}
                    className="bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/50 p-4 rounded-2xl flex flex-col items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <span className="text-xs font-black text-rose-300">MERON (RED)</span>
                    <span className="text-sm font-black text-white">1.95x</span>
                  </button>
                  <button
                    disabled={cockfightBattle}
                    onClick={() => playCockfight('DRAW')}
                    className="bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/50 p-4 rounded-2xl flex flex-col items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <span className="text-xs font-black text-amber-300">BDD (DRAW)</span>
                    <span className="text-sm font-black text-white">8.0x</span>
                  </button>
                  <button
                    disabled={cockfightBattle}
                    onClick={() => playCockfight('WALA')}
                    className="bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/50 p-4 rounded-2xl flex flex-col items-center gap-1 cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <span className="text-xs font-black text-blue-300">WALA (BLUE)</span>
                    <span className="text-sm font-black text-white">1.95x</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MARBLES RACE ARCADE */}
          {game.gameType === 'marbles' && (
            <div className="flex flex-col gap-4 text-center">
              <div className="bg-slate-950 p-5 rounded-2xl border border-amber-500/30">
                <div className="text-xs font-black text-amber-300 tracking-widest uppercase mb-3">MARBLES RACE PRO ARCADE</div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { id: 'RED', label: '🔴 RED MARBLE', mult: '3.5x' },
                    { id: 'BLUE', label: '🔵 BLUE MARBLE', mult: '3.5x' },
                    { id: 'GREEN', label: '🟢 GREEN MARBLE', mult: '3.5x' },
                    { id: 'GOLD', label: '🟡 GOLD MARBLE', mult: '5.0x' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      disabled={marblesRacing}
                      onClick={() => playMarbles(m.id as any)}
                      className="bg-slate-900 hover:bg-slate-800 border border-slate-700 p-3 rounded-xl flex items-center justify-between cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                    >
                      <span className="text-xs font-black text-slate-200">{m.label}</span>
                      <span className="text-xs font-black text-amber-400">{m.mult}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* GENERAL MATCH PREVIEW */}
          {(!game.gameType || game.gameType === 'general') && (
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 flex flex-col items-center text-center gap-4">
              <Trophy className="w-12 h-12 text-cyan-400 animate-bounce" />
              <div>
                <h3 className="text-base font-extrabold text-slate-100">{game.title} Live Match Arena</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  Connecting to live streaming odds feed from {game.provider}. Select match outcomes and place bets instantly.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 w-full max-w-sm mt-2">
                <button 
                  onClick={() => placeBet(game.title, Number(customBetInput) || betAmount, 1.95)}
                  className="bg-slate-900 hover:bg-slate-800 border border-slate-700 p-3 rounded-xl flex flex-col items-center cursor-pointer"
                >
                  <span className="text-xs font-bold text-slate-300">Team A Win</span>
                  <span className="text-sm font-black text-emerald-400">1.95x</span>
                </button>
                <button 
                  onClick={() => placeBet(game.title, Number(customBetInput) || betAmount, 2.10)}
                  className="bg-slate-900 hover:bg-slate-800 border border-slate-700 p-3 rounded-xl flex flex-col items-center cursor-pointer"
                >
                  <span className="text-xs font-bold text-slate-300">Team B Win</span>
                  <span className="text-sm font-black text-emerald-400">2.10x</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RESULT POPUP MODAL (WIN / LOSS CELEBRATION) */}
      {resultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in">
          <div
            className={`relative w-full max-w-sm rounded-3xl border-2 p-6 flex flex-col items-center text-center shadow-2xl transition-all ${
              resultModal.isWin
                ? 'bg-gradient-to-b from-slate-900 via-emerald-950/90 to-slate-950 border-emerald-500 shadow-emerald-500/20'
                : 'bg-gradient-to-b from-slate-900 via-rose-950/90 to-slate-950 border-rose-500/60 shadow-rose-500/20'
            }`}
          >
            <button
              onClick={() => setResultModal(null)}
              className="absolute top-3 right-3 p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800/80 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 ${
                resultModal.isWin
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 animate-bounce'
                  : 'bg-rose-500/20 text-rose-400 border border-rose-400/40'
              }`}
            >
              {resultModal.isWin ? <Trophy className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
            </div>

            <h3
              className={`text-lg font-black uppercase tracking-tight ${
                resultModal.isWin ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {resultModal.title}
            </h3>

            <p className="text-xs text-slate-300 font-bold mt-1 max-w-xs">{resultModal.subtitle}</p>

            <div className="mt-2 text-[10px] font-mono font-bold text-amber-400 bg-amber-950/60 px-2.5 py-1 rounded-full border border-amber-500/30 flex items-center gap-1">
              <Clock className="w-3 h-3 animate-spin" /> Auto-closing in 3s...
            </div>

            {resultModal.isWin && resultModal.amount !== undefined && (
              <div className="my-4 bg-emerald-950/80 border border-emerald-500/50 rounded-2xl px-6 py-2.5">
                <span className="text-[10px] uppercase font-bold text-emerald-300/80 block">Payout Received</span>
                <span className="text-3xl font-black text-emerald-300 font-mono">
                  +{currencySign}{resultModal.amount.toLocaleString()}
                </span>
              </div>
            )}

            <button
              onClick={() => setResultModal(null)}
              className={`w-full py-3 mt-3 rounded-xl font-black text-xs uppercase shadow-lg transition-transform hover:scale-105 cursor-pointer ${
                resultModal.isWin
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
            >
              {resultModal.isWin ? 'CONTINUE PLAYING 🎉' : 'OKAY, TRY AGAIN'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

