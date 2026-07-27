import React, { createContext, useContext, useState, useEffect } from 'react';
import { uploadCloudSettings, fetchCloudSettings, listenToLocalBroadcast } from '../lib/cloudSync';
import {
  User,
  DepositRequest,
  WithdrawalRequest,
  Currency,
  BetRecord,
  PaymentNumberSetting,
  AdminSystemSettings
} from '../types';

interface AppContextType {
  currentUser: User | null;
  selectedCurrency: Currency;
  setCurrency: (currency: Currency) => void;
  users: User[];
  deposits: DepositRequest[];
  withdrawals: WithdrawalRequest[];
  betHistory: BetRecord[];
  paymentNumbers: PaymentNumberSetting;
  systemSettings: AdminSystemSettings;
  
  // Auth
  login: (idOrEmail: string, pass: string) => { success: boolean; message: string; isAdmin?: boolean };
  register: (username: string, phone: string, password?: string, referredBy?: string) => { success: boolean; message: string };
  logout: () => void;
  
  // User Actions
  bindWithdrawWallet: (method: string, number: string) => { success: boolean; message: string };
  submitDeposit: (method: DepositRequest['method'], amount: number, trxId: string, accountNumber?: string) => void;
  submitWithdrawal: (method: string, amount: number, accountNumber: string) => { success: boolean; message: string };
  placeBet: (gameTitle: string, betAmount: number, winMultiplier: number) => { success: boolean; winAmount: number; newBalance: number };
  
  // Admin Actions
  toggleBanUser: (userId: string, reason?: string) => void;
  approveDeposit: (depositId: string) => void;
  rejectDeposit: (depositId: string, note?: string) => void;
  approveWithdrawal: (withdrawalId: string) => void;
  rejectWithdrawal: (withdrawalId: string, note?: string) => void;
  manualCreditUser: (userId: string, amount: number, note: string) => void;
  createDemoUser: (username: string, phone: string, password: string, initialBalance: number) => { success: boolean; message: string; user?: User };
  updateUserTurnover: (userId: string, turnoverRequired: number, turnoverCompleted?: number) => void;
  updatePaymentNumbers: (numbers: Partial<PaymentNumberSetting>) => void;
  updateSystemSettings: (settings: Partial<AdminSystemSettings>) => void;
  
  // UI modals
  bonus500ModalOpen: boolean;
  setBonus500ModalOpen: (open: boolean) => void;
  depositModalOpen: boolean;
  setDepositModalOpen: (open: boolean) => void;
  withdrawModalOpen: boolean;
  setWithdrawModalOpen: (open: boolean) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  supportModalOpen: boolean;
  setSupportModalOpen: (open: boolean) => void;
  comingSoonModalGame: any | null;
  setComingSoonModalGame: (game: any | null) => void;
  activeTab: 'home' | 'promo' | 'deposit' | 'agent' | 'mine' | 'admin';
  setActiveTab: (tab: 'home' | 'promo' | 'deposit' | 'agent' | 'mine' | 'admin') => void;
}

const DEFAULT_USERS: User[] = [
  {
    id: 'ADMIN-001',
    username: 'admin2026@#',
    phone: '01900000000',
    email: 'admin@silversbet.com',
    balance: 500000,
    vipLevel: 10,
    role: 'admin',
    isBanned: false,
    totalDeposited: 1250000,
    totalWithdrawn: 300000,
    totalBets: 450,
    totalWon: 980000,
    createdAt: '2026-01-01',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    referredCount: 15,
    bonus500Claimed: true
  },
  {
    id: 'USER-8821',
    username: 'rahim_king99',
    phone: '01711223344',
    email: 'rahim99@gmail.com',
    balance: 15450,
    vipLevel: 3,
    role: 'user',
    isBanned: false,
    totalDeposited: 35000,
    totalWithdrawn: 12000,
    totalBets: 128,
    totalWon: 24000,
    createdAt: '2026-02-10',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
    referredCount: 2,
    boundWallet: { method: 'bKash', number: '01711223344', boundAt: '2026-02-11' },
    bonus500Claimed: true
  },
  {
    id: 'USER-9042',
    username: 'karim_bettor',
    phone: '01822334455',
    email: 'karim@gmail.com',
    balance: 8200,
    vipLevel: 2,
    role: 'user',
    isBanned: false,
    totalDeposited: 20000,
    totalWithdrawn: 15000,
    totalBets: 84,
    totalWon: 18200,
    createdAt: '2026-03-01',
    referredBy: 'USER-8821',
    referredCount: 1,
    boundWallet: { method: 'Nagad', number: '01822334455', boundAt: '2026-03-02' },
    bonus500Claimed: false
  },
  {
    id: 'USER-4019',
    username: 'tanvir_boss',
    phone: '01933445566',
    email: 'tanvir@gmail.com',
    balance: 0,
    vipLevel: 1,
    role: 'user',
    isBanned: true,
    banReason: 'Multiple account abuse & fraudulent chargeback attempt',
    bannedAt: '2026-07-20',
    totalDeposited: 5000,
    totalWithdrawn: 0,
    totalBets: 12,
    totalWon: 1200,
    createdAt: '2026-04-15',
    referredCount: 0,
    bonus500Claimed: false
  },
  {
    id: 'USER-1002',
    username: 'shuvo_aviator',
    phone: '01644556677',
    email: 'shuvo@gmail.com',
    balance: 42500,
    vipLevel: 4,
    role: 'user',
    isBanned: false,
    totalDeposited: 85000,
    totalWithdrawn: 40000,
    totalBets: 310,
    totalWon: 92000,
    createdAt: '2026-01-18',
    referredBy: 'USER-8821',
    referredCount: 3,
    boundWallet: { method: 'bKash', number: '01644556677', boundAt: '2026-01-19' },
    bonus500Claimed: true
  }
];

const DEFAULT_DEPOSITS: DepositRequest[] = [
  {
    id: 'DEP-88219',
    userId: 'USER-8821',
    username: 'rahim_king99',
    method: 'bKash',
    amount: 5000,
    currency: 'BDT',
    trxId: 'BK9X7281M2',
    accountNumber: '01711223344',
    status: 'approved',
    createdAt: '2026-07-25 14:32',
    processedAt: '2026-07-25 14:35',
  },
  {
    id: 'DEP-90422',
    userId: 'USER-9042',
    username: 'karim_bettor',
    method: 'Nagad',
    amount: 10000,
    currency: 'BDT',
    trxId: 'NG7A9103P4',
    accountNumber: '01822334455',
    status: 'approved',
    createdAt: '2026-07-26 10:15',
    processedAt: '2026-07-26 10:18',
  },
  {
    id: 'DEP-10025',
    userId: 'USER-1002',
    username: 'shuvo_aviator',
    method: 'bKash',
    amount: 25000,
    currency: 'BDT',
    trxId: 'BK2026X9011',
    accountNumber: '01644556677',
    status: 'pending',
    createdAt: '2026-07-26 18:10',
  }
];

const DEFAULT_WITHDRAWALS: WithdrawalRequest[] = [
  {
    id: 'WTH-3021',
    userId: 'USER-8821',
    username: 'rahim_king99',
    method: 'bKash',
    accountNumber: '01711223344',
    amount: 3000,
    currency: 'BDT',
    status: 'pending',
    createdAt: '2026-07-26 16:40',
  }
];

const DEFAULT_PAYMENT_NUMBERS: PaymentNumberSetting = {
  bKash: { number: '01700988776', type: 'Cash Out' },
  Nagad: { number: '01800988776', type: 'Send Money' },
  Rocket: { number: '01900988776', type: 'Cash Out' },
  Upay: { number: '01600988776', type: 'Send Money' },
  usdtTrc20: { number: 'TX9kPz2L91sMvqE8Hk72ZaP01MmnBv4', type: 'Send Money' },
};

const DEFAULT_SYSTEM_SETTINGS: AdminSystemSettings = {
  withdrawNotice: 'Withdrawals are processed automatically within 10-30 minutes after Admin verification. Single account single wallet policy strictly enforced.'
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load saved state or default
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('silversbet_users_v2');
    return saved ? JSON.parse(saved) : DEFAULT_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('silversbet_current_user_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed) {
          const latest = DEFAULT_USERS.find(u => u.id === parsed.id || u.username === parsed.username);
          return latest || parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return null; // Default to null (Guest) for all new visitors
  });

  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('BDT');

  const [deposits, setDeposits] = useState<DepositRequest[]>(() => {
    const saved = localStorage.getItem('silversbet_deposits_v2');
    return saved ? JSON.parse(saved) : DEFAULT_DEPOSITS;
  });

  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>(() => {
    const saved = localStorage.getItem('silversbet_withdrawals_v2');
    return saved ? JSON.parse(saved) : DEFAULT_WITHDRAWALS;
  });

  const [betHistory, setBetHistory] = useState<BetRecord[]>([]);

  const [paymentNumbers, setPaymentNumbers] = useState<PaymentNumberSetting>(() => {
    const saved = localStorage.getItem('silversbet_payment_numbers_v2');
    return saved ? JSON.parse(saved) : DEFAULT_PAYMENT_NUMBERS;
  });

  const [systemSettings, setSystemSettings] = useState<AdminSystemSettings>(() => {
    const saved = localStorage.getItem('silversbet_system_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SYSTEM_SETTINGS;
  });

  // UI state
  const [bonus500ModalOpen, setBonus500ModalOpen] = useState(false);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [comingSoonModalGame, setComingSoonModalGame] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'home' | 'promo' | 'deposit' | 'agent' | 'mine' | 'admin'>('home');

  // Initial Cloud Settings Sync across Vercel & devices
  useEffect(() => {
    fetchCloudSettings().then((cloudData) => {
      if (cloudData) {
        if (cloudData.paymentNumbers) setPaymentNumbers(cloudData.paymentNumbers);
        if (cloudData.systemSettings) setSystemSettings(cloudData.systemSettings);
        if (cloudData.users && Array.isArray(cloudData.users) && cloudData.users.length > 0) {
          setUsers(cloudData.users);
        }
        if (cloudData.deposits && Array.isArray(cloudData.deposits)) {
          setDeposits(cloudData.deposits);
        }
        if (cloudData.withdrawals && Array.isArray(cloudData.withdrawals)) {
          setWithdrawals(cloudData.withdrawals);
        }
      }
    });

    const unsubscribe = listenToLocalBroadcast((data) => {
      if (data.paymentNumbers) setPaymentNumbers(data.paymentNumbers);
      if (data.systemSettings) setSystemSettings(data.systemSettings);
      if (data.users && Array.isArray(data.users)) setUsers(data.users);
      if (data.deposits && Array.isArray(data.deposits)) setDeposits(data.deposits);
      if (data.withdrawals && Array.isArray(data.withdrawals)) setWithdrawals(data.withdrawals);
    });

    return () => unsubscribe();
  }, []);

  // Sync state to localStorage & Cloud Sync
  useEffect(() => {
    localStorage.setItem('silversbet_users_v2', JSON.stringify(users));
    uploadCloudSettings({ users, deposits, withdrawals, paymentNumbers, systemSettings });
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('silversbet_current_user_v2', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('silversbet_current_user_v2');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('silversbet_deposits_v2', JSON.stringify(deposits));
    uploadCloudSettings({ users, deposits, withdrawals, paymentNumbers, systemSettings });
  }, [deposits]);

  useEffect(() => {
    localStorage.setItem('silversbet_withdrawals_v2', JSON.stringify(withdrawals));
    uploadCloudSettings({ users, deposits, withdrawals, paymentNumbers, systemSettings });
  }, [withdrawals]);

  useEffect(() => {
    localStorage.setItem('silversbet_payment_numbers_v2', JSON.stringify(paymentNumbers));
    uploadCloudSettings({ users, deposits, withdrawals, paymentNumbers, systemSettings });
  }, [paymentNumbers]);

  useEffect(() => {
    localStorage.setItem('silversbet_system_settings', JSON.stringify(systemSettings));
    uploadCloudSettings({ users, deposits, withdrawals, paymentNumbers, systemSettings });
  }, [systemSettings]);

  // Sync currentUser with users state if banned or balance changes
  useEffect(() => {
    if (currentUser) {
      const freshUser = users.find(u => u.id === currentUser.id);
      if (freshUser) {
        setCurrentUser(freshUser);
      }
    }
  }, [users]);

  // Check 500 BDT bonus eligibility helper
  const checkAndAwardBonus = (user: User, updatedUsersList: User[]): { updatedUser: User; bonusAwarded: boolean } => {
    if (user.bonus500Claimed) return { updatedUser: user, bonusAwarded: false };

    // Task 1: Share/invite at least 2 users
    const task1Done = user.referredCount >= 2;
    // Task 2: Add/bind withdrawal wallet
    const task2Done = !!user.boundWallet && user.boundWallet.number.trim().length > 0;

    if (task1Done && task2Done) {
      const bonusAmount = 500;
      const updatedUser: User = {
        ...user,
        balance: user.balance + bonusAmount,
        bonus500Claimed: true,
        turnoverRequired: user.turnoverRequired || 500, // Initial 500 BDT turnover required
        turnoverCompleted: user.turnoverCompleted || 0
      };
      return { updatedUser, bonusAwarded: true };
    }

    return { updatedUser: user, bonusAwarded: false };
  };

  // Auth Functions
  const login = (idOrEmail: string, pass: string) => {
    const trimmedId = idOrEmail.trim();
    const trimmedPass = pass.trim();

    if (
      (trimmedId === 'admin2026@#' || trimmedId === 'admin' || trimmedId === 'ADMIN-001') &&
      trimmedPass === '019admin@@'
    ) {
      const adminAcc = users.find(u => u.role === 'admin') || DEFAULT_USERS[0];
      setCurrentUser(adminAcc);
      setActiveTab('admin');
      return { success: true, message: 'Welcome Admin! Logged into Admin Panel.', isAdmin: true };
    }

    // Normal user login check by ID, Username, or Phone
    const match = users.find(
      u => u.username.toLowerCase() === trimmedId.toLowerCase() || 
           u.phone === trimmedId || 
           u.email?.toLowerCase() === trimmedId.toLowerCase() ||
           u.id.toLowerCase() === trimmedId.toLowerCase()
    );

    if (!match) {
      return { success: false, message: 'Account not found. Please register with your phone number.' };
    }

    if (match.isBanned) {
      return {
        success: false,
        message: `Account BANNED! ID ${match.id} is banned by Risk Control. Reason: ${match.banReason || 'Security Policy Violation'}`
      };
    }

    // Verify password if user has set a password
    if (match.password && pass && match.password !== pass) {
      return { success: false, message: 'Incorrect Password! Please check and try again.' };
    }

    setCurrentUser(match);
    return { success: true, message: `Welcome back, ${match.username}!` };
  };

  const register = (username: string, phone: string, password?: string, referredBy?: string) => {
    const cleanUsername = username.trim();
    const cleanPhone = phone.trim();

    if (!cleanPhone) {
      return { success: false, message: 'Mobile Phone Number is required!' };
    }

    // RULE: 1 number দিয়ে ২ বার id খোলা যাবে না!
    const phoneExists = users.some(u => u.phone === cleanPhone);
    if (phoneExists) {
      return { success: false, message: '১ টি নাম্বার দিয়ে ২ বার ID খোলা যাবে না (This phone number is already registered!)' };
    }

    const usernameExists = users.some(u => u.username.toLowerCase() === cleanUsername.toLowerCase());
    if (usernameExists) {
      return { success: false, message: 'Username is already taken! Choose another.' };
    }

    const newId = `USER-${Math.floor(1000 + Math.random() * 9000)}`;

    const newUser: User = {
      id: newId,
      username: cleanUsername,
      phone: cleanPhone,
      password: password || undefined,
      balance: 0,
      vipLevel: 1,
      role: 'user',
      isBanned: false,
      totalDeposited: 0,
      totalWithdrawn: 0,
      totalBets: 0,
      totalWon: 0,
      createdAt: new Date().toISOString().split('T')[0],
      referredBy: referredBy?.trim() || undefined,
      referredCount: 0,
      bonus500Claimed: false
    };

    // If registered via a referrer, update referrer's referredCount
    let updatedUsers = [newUser, ...users];
    if (referredBy) {
      updatedUsers = updatedUsers.map(u => {
        if (u.id === referredBy || u.username === referredBy) {
          const updatedReferrer = { ...u, referredCount: (u.referredCount || 0) + 1 };
          const { updatedUser, bonusAwarded } = checkAndAwardBonus(updatedReferrer, updatedUsers);
          if (bonusAwarded) {
            alert(`🎉 Congratulations ${u.username}! You completed both tasks (Invited 2 friends + Added Wallet). BDT 500 Bonus added to your wallet!`);
          }
          return updatedUser;
        }
        return u;
      });
    }

    setUsers(updatedUsers);
    const createdUserInList = updatedUsers.find(u => u.id === newId) || newUser;
    setCurrentUser(createdUserInList);

    return {
      success: true,
      message: `Account created successfully! ID: ${newId}. Complete 2 tasks (Invite 2 friends & Add Withdrawal Wallet) to get ৳500 Bonus!`
    };
  };

  const logout = () => {
    setCurrentUser(null);
    if (activeTab === 'admin') {
      setActiveTab('home');
    }
  };

  const setCurrency = (c: Currency) => {
    setSelectedCurrency(c);
  };

  // Bind Withdrawal Wallet with AUTO-BAN for Duplicate Number
  const bindWithdrawWallet = (method: string, walletNumber: string) => {
    if (!currentUser) return { success: false, message: 'Please login first' };
    if (currentUser.isBanned) return { success: false, message: 'Account is BANNED.' };

    const cleanNum = walletNumber.trim();
    if (!cleanNum) return { success: false, message: 'Enter a valid wallet number.' };

    // STRICT RULE: "1 ta withdraw wallet number 1 bar e deowa zabe 2 bar dile auto ban kore diba"
    // Check if this wallet number is already bound by ANY other user
    const duplicateOwner = users.find(u => 
      u.id !== currentUser.id && 
      (
        u.boundWallet?.number === cleanNum ||
        u.phone === cleanNum
      )
    );

    if (duplicateOwner) {
      // AUTO BAN IMMEDIATELY!
      const banReasonStr = `১ টি উইথড্র ওয়ালেট ওয়ালেট একাধিক একাউন্টে ব্যবহার করার জন্য একাউন্ট অটো-ব্যান করা হয়েছে (Duplicate Wallet ${cleanNum} Fraud)`;
      toggleBanUser(currentUser.id, banReasonStr);
      return {
        success: false,
        message: `⚠️ Security Violation: ID ${currentUser.id} was AUTO-BANNED for using a wallet number already tied to another account (${duplicateOwner.id}).`
      };
    }

    const boundObj = { method, number: cleanNum, boundAt: new Date().toISOString().split('T')[0] };

    // Update user's bound wallet
    let updatedUser: User = { ...currentUser, boundWallet: boundObj };

    // Check if 500 BDT bonus can be awarded
    const { updatedUser: userWithBonus, bonusAwarded } = checkAndAwardBonus(updatedUser, users);

    setUsers(prev => prev.map(u => u.id === currentUser.id ? userWithBonus : u));
    setCurrentUser(userWithBonus);

    if (bonusAwarded) {
      alert(`🎉 ৳500 BONUS UNLOCKED! You completed both tasks! ৳500 cash credited to your balance.`);
    }

    return { success: true, message: `Withdrawal wallet (${method}: ${cleanNum}) bound successfully!` };
  };

  // Deposit Action
  const submitDeposit = (method: DepositRequest['method'], amount: number, trxId: string, accountNumber?: string) => {
    if (!currentUser) return;
    
    if (currentUser.isBanned) {
      alert('Your account is banned. Cannot deposit.');
      return;
    }

    const newReq: DepositRequest = {
      id: `DEP-${Math.floor(10000 + Math.random() * 90000)}`,
      userId: currentUser.id,
      username: currentUser.username,
      method,
      amount,
      currency: selectedCurrency,
      trxId: trxId.trim().toUpperCase(),
      accountNumber: accountNumber?.trim() || currentUser.phone,
      status: 'pending',
      createdAt: new Date().toLocaleString(),
    };

    setDeposits(prev => [newReq, ...prev]);
    setDepositModalOpen(false);
    alert(`Deposit Request Submitted for ৳${amount}! TxID: ${trxId}. Admin will review and approve.`);
  };

  // Withdrawal Action
  const submitWithdrawal = (method: string, amount: number, accountNumber: string) => {
    if (!currentUser) return { success: false, message: 'Please login first' };
    if (currentUser.isBanned) return { success: false, message: 'Account is BANNED.' };

    const lowerMethod = method.toLowerCase();
    if (!lowerMethod.includes('bkash') && !lowerMethod.includes('nagad')) {
      return { success: false, message: 'Withdrawal is strictly allowed via bKash and Nagad only!' };
    }

    if (currentUser.balance < amount) {
      return { success: false, message: 'Insufficient wallet balance!' };
    }

    const cleanAccountNum = accountNumber.trim();

    // Check duplicate wallet rule again upon withdrawal submission!
    const duplicateOwner = users.find(u => 
      u.id !== currentUser.id && 
      (u.boundWallet?.number === cleanAccountNum || u.phone === cleanAccountNum)
    );

    if (duplicateOwner) {
      // AUTO-BAN
      const banReasonStr = `১ টি উইথড্র ওয়ালেট ওয়ালেট একাধিক একাউন্টে ব্যবহার করার জন্য একাউন্ট অটো-ব্যান করা হয়েছে (Duplicate Wallet ${cleanAccountNum})`;
      toggleBanUser(currentUser.id, banReasonStr);
      return {
        success: false,
        message: `⚠️ Security Violation: ID ${currentUser.id} was AUTO-BANNED for using a wallet number bound to another account!`
      };
    }

    // CHECK DEPOSIT TIER REQUIREMENT FOR FREE BONUS WITHDRAWAL:
    // 500 taka bonus withdraw -> needs 100 deposit
    // 1000 taka bonus withdraw -> needs 200 deposit
    // 2000 taka bonus withdraw -> needs 400 deposit
    // 5000 taka bonus withdraw -> needs 1000 deposit
    let reqDeposit = 0;
    if (amount <= 500) reqDeposit = 100;
    else if (amount <= 1000) reqDeposit = 200;
    else if (amount <= 2000) reqDeposit = 400;
    else reqDeposit = 1000;

    if (currentUser.totalDeposited < reqDeposit) {
      return {
        success: false,
        message: `⚠️ Deposit Required for Withdrawal: ফ্রি বোনাস বা ব্যালেন্স দিয়ে ৳${amount} টাকা উইথড্র করতে আপনাকে নূন্যতম ৳${reqDeposit} টাকা ডিপোজিট করতে হবে! আপনার বর্তমান মোট ডিপোজিট ৳${currentUser.totalDeposited}। ডিপোজিট পেজে গিয়ে ৳${reqDeposit} টাকা ডিপোজিট সম্পন্ন করে উইথড্র সাবমিট করুন।`
      };
    }

    // CHECK TURNOVER REQUIREMENT:
    const targetTurnover = currentUser.turnoverRequired || 0;
    const currentTurnover = currentUser.turnoverCompleted || 0;
    if (targetTurnover > 0 && currentTurnover < targetTurnover) {
      return {
        success: false,
        message: `⚠️ Turnover Requirement Incomplete: আপনার বর্তমান টার্নওভার অপূর্ণ! প্রয়োজনীয় টার্নওভার: ৳${targetTurnover}, সম্পন্ন: ৳${currentTurnover}। বাকি টার্নওভার: ৳${targetTurnover - currentTurnover}। আরো গেম খেলে টার্নওভার পূরণ করুন!`
      };
    }

    // Deduct balance
    const updatedBalance = currentUser.balance - amount;
    const newWth: WithdrawalRequest = {
      id: `WTH-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: currentUser.id,
      username: currentUser.username,
      method: method.includes('bKash') ? 'bKash' : 'Nagad',
      accountNumber: cleanAccountNum,
      amount,
      currency: selectedCurrency,
      status: 'pending',
      createdAt: new Date().toLocaleString(),
    };

    setWithdrawals(prev => [newWth, ...prev]);
    
    // Auto bind wallet if not bound
    let userToSave: User = {
      ...currentUser,
      balance: updatedBalance,
      boundWallet: currentUser.boundWallet || { method, number: cleanAccountNum, boundAt: new Date().toISOString().split('T')[0] }
    };

    const { updatedUser: finalUser, bonusAwarded } = checkAndAwardBonus(userToSave, users);

    setUsers(prev => prev.map(u => u.id === currentUser.id ? finalUser : u));
    setCurrentUser(finalUser);

    if (bonusAwarded) {
      alert(`🎉 ৳500 BONUS UNLOCKED! You completed both tasks! ৳500 cash credited.`);
    }

    return { success: true, message: 'Withdrawal request submitted! Status: Pending. Admin will process within 10-30 mins.' };
  };

  // Play Game & Place Bet
  const placeBet = (gameTitle: string, betAmount: number, winMultiplier: number) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return { success: false, winAmount: 0, newBalance: 0 };
    }

    if (currentUser.isBanned) {
      alert('Account BANNED. Bet rejected.');
      return { success: false, winAmount: 0, newBalance: currentUser.balance };
    }

    if (currentUser.balance < betAmount) {
      alert('Insufficient Balance! Please Deposit cash into your wallet.');
      setDepositModalOpen(true);
      return { success: false, winAmount: 0, newBalance: currentUser.balance };
    }

    const winAmount = Math.round(betAmount * winMultiplier);
    const balanceDelta = winAmount - betAmount;
    const newBal = currentUser.balance + balanceDelta;
    const isWin = winMultiplier > 1;

    // Record bet
    const betRec: BetRecord = {
      id: `BET-${Date.now()}`,
      userId: currentUser.id,
      gameTitle,
      amount: betAmount,
      payout: winAmount,
      multiplier: winMultiplier,
      isWin,
      timestamp: new Date().toLocaleTimeString(),
    };

    setBetHistory(prev => [betRec, ...prev].slice(0, 50));

    // Update user balance, stats & turnoverCompleted
    setUsers(prev =>
      prev.map(u => {
        if (u.id === currentUser.id) {
          return {
            ...u,
            balance: newBal,
            totalBets: u.totalBets + 1,
            totalWon: isWin ? u.totalWon + winAmount : u.totalWon,
            turnoverCompleted: (u.turnoverCompleted || 0) + betAmount
          };
        }
        return u;
      })
    );

    return { success: true, winAmount, newBalance: newBal };
  };

  // ADMIN ACTIONS: BAN & UNBAN ID
  const toggleBanUser = (userId: string, reason?: string) => {
    setUsers(prev =>
      prev.map(u => {
        if (u.id === userId) {
          const nextBanState = !u.isBanned;
          return {
            ...u,
            isBanned: nextBanState,
            banReason: nextBanState ? (reason || 'Banned by Admin Risk Control') : undefined,
            bannedAt: nextBanState ? new Date().toISOString().split('T')[0] : undefined,
          };
        }
        return u;
      })
    );
  };

  const approveDeposit = (depositId: string) => {
    const dep = deposits.find(d => d.id === depositId);
    if (!dep || dep.status === 'approved') return;

    // Credit funds to target user & update turnover if deposit >= 100
    setUsers(prev =>
      prev.map(u => {
        if (u.id === dep.userId) {
          const newTotalDep = u.totalDeposited + dep.amount;
          // Rule: 100 deposit sets turnover requirement to 1,00,000 (1 Lakh)
          const newTurnoverReq = dep.amount >= 100 ? 100000 : (u.turnoverRequired || 500);
          return {
            ...u,
            balance: u.balance + dep.amount,
            totalDeposited: newTotalDep,
            turnoverRequired: newTurnoverReq
          };
        }
        return u;
      })
    );

    // Update deposit request status
    setDeposits(prev =>
      prev.map(d =>
        d.id === depositId
          ? { ...d, status: 'approved', processedAt: new Date().toLocaleString() }
          : d
      )
    );
  };

  const createDemoUser = (username: string, phone: string, password: string, initialBalance: number) => {
    const cleanUsername = username.trim();
    const cleanPhone = phone.trim();
    const cleanPassword = password ? password.trim() : '123456';

    if (!cleanUsername || !cleanPhone) {
      return { success: false, message: 'Username and Phone number are required for Demo account!' };
    }

    const demoId = `DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
    const newDemoUser: User = {
      id: demoId,
      username: cleanUsername,
      phone: cleanPhone,
      password: cleanPassword,
      balance: initialBalance || 10000,
      vipLevel: 1,
      role: 'user',
      isBanned: false,
      isDemo: true,
      totalDeposited: 0,
      totalWithdrawn: 0,
      totalBets: 0,
      totalWon: 0,
      createdAt: new Date().toISOString().split('T')[0],
      referredCount: 0,
      bonus500Claimed: true,
      turnoverRequired: 0,
      turnoverCompleted: 0
    };

    setUsers(prev => [newDemoUser, ...prev]);
    return {
      success: true,
      message: `Demo account created successfully!\n\nLogin ID/Phone: ${cleanPhone}\nUsername: ${cleanUsername}\nPassword: ${cleanPassword}\nBalance: ৳${initialBalance}`,
      user: newDemoUser
    };
  };

  const updateUserTurnover = (userId: string, turnoverRequired: number, turnoverCompleted?: number) => {
    setUsers(prev =>
      prev.map(u => {
        if (u.id === userId) {
          return {
            ...u,
            turnoverRequired: turnoverRequired,
            turnoverCompleted: turnoverCompleted !== undefined ? turnoverCompleted : (u.turnoverCompleted || 0)
          };
        }
        return u;
      })
    );
  };

  const rejectDeposit = (depositId: string, note?: string) => {
    setDeposits(prev =>
      prev.map(d =>
        d.id === depositId
          ? {
              ...d,
              status: 'rejected',
              processedAt: new Date().toLocaleString(),
              adminNote: note || 'Rejected by Admin',
            }
          : d
      )
    );
  };

  const approveWithdrawal = (withdrawalId: string) => {
    const wth = withdrawals.find(w => w.id === withdrawalId);
    if (!wth || wth.status === 'approved') return;

    setWithdrawals(prev =>
      prev.map(w => (w.id === withdrawalId ? { ...w, status: 'approved', processedAt: new Date().toLocaleString() } : w))
    );

    // Update user stats
    setUsers(prev =>
      prev.map(u => (u.id === wth.userId ? { ...u, totalWithdrawn: u.totalWithdrawn + wth.amount } : u))
    );
  };

  const rejectWithdrawal = (withdrawalId: string, note?: string) => {
    const wth = withdrawals.find(w => w.id === withdrawalId);
    if (!wth || wth.status !== 'pending') return;

    // Refund money back to user balance
    setUsers(prev =>
      prev.map(u => (u.id === wth.userId ? { ...u, balance: u.balance + wth.amount } : u))
    );

    setWithdrawals(prev =>
      prev.map(w => (
        w.id === withdrawalId 
          ? { ...w, status: 'rejected', processedAt: new Date().toLocaleString(), adminNote: note || 'Rejected by Admin' } 
          : w
      ))
    );
  };

  const manualCreditUser = (userId: string, amount: number, note: string) => {
    setUsers(prev =>
      prev.map(u => {
        if (u.id === userId) {
          return {
            ...u,
            balance: Math.max(0, u.balance + amount),
            totalDeposited: amount > 0 ? u.totalDeposited + amount : u.totalDeposited,
          };
        }
        return u;
      })
    );

    if (amount > 0) {
      const manualLog: DepositRequest = {
        id: `DEP-MAN-${Math.floor(1000 + Math.random() * 9000)}`,
        userId,
        username: users.find(u => u.id === userId)?.username || 'User',
        method: 'Bank Transfer',
        amount,
        currency: selectedCurrency,
        trxId: `ADMIN_CREDIT_${Date.now().toString().slice(-6)}`,
        status: 'approved',
        createdAt: new Date().toLocaleString(),
        processedAt: new Date().toLocaleString(),
        adminNote: note || 'Manual Admin Deposit Credit',
      };
      setDeposits(prev => [manualLog, ...prev]);
    }
  };

  const updatePaymentNumbers = (numbers: Partial<PaymentNumberSetting>) => {
    setPaymentNumbers(prev => {
      const updated = { ...prev, ...numbers };
      uploadCloudSettings({ paymentNumbers: updated, systemSettings });
      return updated;
    });
  };

  const updateSystemSettings = (settings: Partial<AdminSystemSettings>) => {
    setSystemSettings(prev => {
      const updated = { ...prev, ...settings };
      uploadCloudSettings({ paymentNumbers, systemSettings: updated });
      return updated;
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        selectedCurrency,
        setCurrency,
        users,
        deposits,
        withdrawals,
        betHistory,
        paymentNumbers,
        systemSettings,
        login,
        register,
        logout,
        bindWithdrawWallet,
        submitDeposit,
        submitWithdrawal,
        placeBet,
        toggleBanUser,
        approveDeposit,
        rejectDeposit,
        approveWithdrawal,
        rejectWithdrawal,
        manualCreditUser,
        createDemoUser,
        updateUserTurnover,
        updatePaymentNumbers,
        updateSystemSettings,
        bonus500ModalOpen,
        setBonus500ModalOpen,
        depositModalOpen,
        setDepositModalOpen,
        withdrawModalOpen,
        setWithdrawModalOpen,
        authModalOpen,
        setAuthModalOpen,
        supportModalOpen,
        setSupportModalOpen,
        comingSoonModalGame,
        setComingSoonModalGame,
        activeTab,
        setActiveTab,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
