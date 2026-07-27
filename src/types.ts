export type Currency = 'BDT' | 'INR' | 'PKR' | 'USD';

export type UserRole = 'user' | 'admin';

export interface BoundWallet {
  method: string;
  number: string;
  boundAt: string;
}

export interface User {
  id: string; // e.g. "USER-1089"
  username: string;
  phone: string; // Mandatory phone number
  password?: string; // Optional stored password
  email?: string;
  balance: number;
  vipLevel: number;
  role: UserRole;
  isBanned: boolean;
  banReason?: string;
  bannedAt?: string;
  totalDeposited: number;
  totalWithdrawn: number;
  totalBets: number;
  totalWon: number;
  createdAt: string;
  avatar?: string;
  
  // Referral, Bonus & Turnover Tracking
  referredBy?: string; // ID of referrer
  referredCount: number; // Number of friends invited who joined
  boundWallet?: BoundWallet; // Unique withdrawal wallet
  bonus500Claimed: boolean; // True if 500 BDT bonus claimed
  turnoverRequired?: number; // Target turnover amount (e.g. 500 initially, 100000 upon deposit)
  turnoverCompleted?: number; // Total valid bet turnover completed
  isDemo?: boolean; // True if created as Demo account from admin
}

export type DepositStatus = 'pending' | 'approved' | 'rejected';

export interface DepositRequest {
  id: string; // DEP-98231
  userId: string;
  username: string;
  method: 'bKash' | 'Nagad' | 'Rocket' | 'Upay' | 'Bank Transfer' | 'USDT' | 'UPI';
  amount: number;
  currency: Currency;
  trxId: string;
  accountNumber?: string;
  status: DepositStatus;
  createdAt: string;
  processedAt?: string;
  adminNote?: string;
}

export type WithdrawalStatus = 'pending' | 'approved' | 'rejected';

export interface WithdrawalRequest {
  id: string;
  userId: string;
  username: string;
  method: string;
  accountNumber: string;
  amount: number;
  currency: Currency;
  status: WithdrawalStatus;
  createdAt: string;
  processedAt?: string;
  adminNote?: string;
}

export interface Game {
  id: string;
  title: string;
  category: 'hot' | 'sports' | 'mini' | 'slots' | 'live' | 'cards' | 'fishing' | 'cockfight' | 'esports' | 'lottery';
  provider: string; // e.g. JILI, Spribe, WG, EVO, SABA, 9Wickets, PG
  image: string;
  tag?: 'HOT' | 'NEW' | 'POPULAR' | '150% BONUS';
  playersCount: number;
  isPlayable: boolean;
  gameType?: 'aviator' | 'mines' | 'wingo' | 'slots' | 'live' | 'sports' | 'fishing' | 'cockfight' | 'cards' | 'roulette' | 'crazytime' | 'marbles' | 'general';
}

export interface BetRecord {
  id: string;
  userId: string;
  gameTitle: string;
  amount: number;
  payout: number;
  multiplier: number;
  isWin: boolean;
  timestamp: string;
}

export interface LiveWinner {
  id: string;
  userIdMasked: string;
  gameName: string;
  amount: number;
  currency: Currency;
  multiplier: string;
  timeAgo: string;
}

export interface PaymentMethodConfig {
  number: string;
  type: 'Cash Out' | 'Send Money' | 'Agent Cash In';
}

export interface PaymentNumberSetting {
  bKash: PaymentMethodConfig;
  Nagad: PaymentMethodConfig;
  Rocket: PaymentMethodConfig;
  Upay: PaymentMethodConfig;
  usdtTrc20: PaymentMethodConfig;
}

export interface AdminSystemSettings {
  withdrawNotice: string;
}

