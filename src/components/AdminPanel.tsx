import React, { useState } from 'react';
import {
  ShieldAlert,
  Users,
  ArrowDownCircle,
  ArrowUpCircle,
  Ban,
  CheckCircle2,
  XCircle,
  Search,
  PlusCircle,
  Settings,
  TrendingUp,
  AlertOctagon,
  Copy,
  MessageSquare
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { User, DepositRequest, WithdrawalRequest, PaymentMethodConfig } from '../types';

export const AdminPanel: React.FC = () => {
  const {
    currentUser,
    users,
    deposits,
    withdrawals,
    toggleBanUser,
    approveDeposit,
    rejectDeposit,
    approveWithdrawal,
    rejectWithdrawal,
    manualCreditUser,
    createDemoUser,
    updateUserTurnover,
    paymentNumbers,
    updatePaymentNumbers,
    systemSettings,
    updateSystemSettings,
    selectedCurrency
  } = useApp();

  const currencySign = selectedCurrency === 'BDT' ? '৳' : selectedCurrency === 'INR' ? '₹' : selectedCurrency === 'PKR' ? '₨' : '$';

  const [activeAdminTab, setActiveAdminTab] = useState<'deposits' | 'users' | 'withdrawals' | 'settings'>('deposits');
  
  // Demo Account Form States
  const [demoUsername, setDemoUsername] = useState('');
  const [demoPhone, setDemoPhone] = useState('');
  const [demoPassword, setDemoPassword] = useState('123456');
  const [demoBalance, setDemoBalance] = useState<number>(10000);
  
  // Search & Filter States
  const [depositSearch, setDepositSearch] = useState('');
  const [depositStatusFilter, setDepositStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | 'active' | 'banned'>('all');

  // Manual Credit Modal State
  const [manualCreditModal, setManualCreditModal] = useState(false);
  const [creditTargetUserId, setCreditTargetUserId] = useState('');
  const [creditAmount, setCreditAmount] = useState(1000);
  const [creditNote, setCreditNote] = useState('Admin Bonus Credit');

  // Ban Modal State
  const [banModal, setBanModal] = useState<{ open: boolean; user: User | null }>({ open: false, user: null });
  const [banReasonInput, setBanReasonInput] = useState('');

  // Rejection Note Modal State for Deposits & Withdrawals
  const [rejectModal, setRejectModal] = useState<{ open: boolean; type: 'deposit' | 'withdrawal'; reqId: string | null }>({
    open: false,
    type: 'deposit',
    reqId: null
  });
  const [rejectNoteInput, setRejectNoteInput] = useState('');

  // Payment Numbers & Types State
  const [bKashConfig, setBKashConfig] = useState<PaymentMethodConfig>(
    paymentNumbers.bKash || { number: '01700988776', type: 'Cash Out' }
  );
  const [nagadConfig, setNagadConfig] = useState<PaymentMethodConfig>(
    paymentNumbers.Nagad || { number: '01800988776', type: 'Send Money' }
  );
  const [rocketConfig, setRocketConfig] = useState<PaymentMethodConfig>(
    paymentNumbers.Rocket || { number: '01900988776', type: 'Cash Out' }
  );
  const [upayConfig, setUpayConfig] = useState<PaymentMethodConfig>(
    paymentNumbers.Upay || { number: '01600988776', type: 'Send Money' }
  );
  const [usdtConfig, setUsdtConfig] = useState<PaymentMethodConfig>(
    paymentNumbers.usdtTrc20 || { number: 'T9x8...ABC1', type: 'Send Money' }
  );

  const [withdrawNoticeInput, setWithdrawNoticeInput] = useState(systemSettings.withdrawNotice || '');

  // Security Check: Must be admin
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="p-8 max-w-xl mx-auto text-center bg-slate-900 border border-slate-800 rounded-2xl my-8">
        <ShieldAlert className="w-16 h-16 text-amber-500 mx-auto mb-4 animate-bounce" />
        <h2 className="text-xl font-black text-slate-100 mb-2">Admin Access Required</h2>
        <p className="text-xs text-slate-400 mb-4">
          Please login with Admin credentials.
        </p>
      </div>
    );
  }

  // Calculated Analytics
  const totalPlatformDeposits = deposits
    .filter(d => d.status === 'approved')
    .reduce((sum, d) => sum + d.amount, 0);

  const pendingDepositsCount = deposits.filter(d => d.status === 'pending').length;
  const totalUsersCount = users.filter(u => u.role !== 'admin').length;
  const bannedUsersCount = users.filter(u => u.isBanned).length;

  // Filtered Deposits
  const filteredDeposits = deposits.filter(d => {
    const matchesSearch =
      d.userId.toLowerCase().includes(depositSearch.toLowerCase()) ||
      d.username.toLowerCase().includes(depositSearch.toLowerCase()) ||
      d.trxId.toLowerCase().includes(depositSearch.toLowerCase());

    const matchesStatus = depositStatusFilter === 'all' ? true : d.status === depositStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered Users
  const filteredUsers = users.filter(u => {
    if (u.role === 'admin') return false;
    const matchesSearch =
      u.id.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
      (u.phone && u.phone.includes(userSearch));

    const matchesStatus =
      userStatusFilter === 'all'
        ? true
        : userStatusFilter === 'banned'
        ? u.isBanned
        : !u.isBanned;

    return matchesSearch && matchesStatus;
  });

  // Handle Ban confirmation
  const confirmBanToggle = () => {
    if (!banModal.user) return;
    toggleBanUser(banModal.user.id, banReasonInput || 'Violated Platform Terms');
    setBanModal({ open: false, user: null });
    setBanReasonInput('');
  };

  // Handle Rejection with Custom Note for both Deposit and Withdrawal
  const confirmRequestReject = () => {
    if (!rejectModal.reqId) return;
    if (rejectModal.type === 'deposit') {
      rejectDeposit(rejectModal.reqId, rejectNoteInput || 'Deposit rejected by admin');
    } else {
      rejectWithdrawal(rejectModal.reqId, rejectNoteInput || 'Withdrawal rejected by admin');
    }
    setRejectModal({ open: false, type: 'deposit', reqId: null });
    setRejectNoteInput('');
  };

  // Handle Manual Credit submit
  const handleManualCreditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!creditTargetUserId) {
      alert('Please select or enter a User ID!');
      return;
    }
    manualCreditUser(creditTargetUserId, creditAmount, creditNote);
    alert(`Successfully credited ${currencySign}${creditAmount} to User ${creditTargetUserId}!`);
    setManualCreditModal(false);
  };

  // Save payment numbers & settings
  const handleSavePaymentNumbers = (e: React.FormEvent) => {
    e.preventDefault();
    updatePaymentNumbers({
      bKash: bKashConfig,
      Nagad: nagadConfig,
      Rocket: rocketConfig,
      Upay: upayConfig,
      usdtTrc20: usdtConfig,
    });
    updateSystemSettings({
      withdrawNotice: withdrawNoticeInput
    });
    alert('Agent Payment Numbers & Admin Notices updated successfully!');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-6" id="admin-panel-root">
      {/* Admin Panel Banner */}
      <div className="bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/80 border border-amber-500/40 p-4 sm:p-6 rounded-2xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500 text-slate-950 rounded-xl shadow-lg font-bold">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-amber-300">
                SILVERS BET ADMIN PANEL
              </h1>
              <span className="bg-amber-500/30 text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-400/40">
                LIVE MANAGEMENT
              </span>
            </div>
            <p className="text-xs text-slate-300 font-medium mt-1">
              Real-time Deposit &amp; Withdrawal Approval Engine, Referral Monitor, &amp; ID Ban Control
            </p>
          </div>
        </div>

        <button
          onClick={() => setManualCreditModal(true)}
          className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 transition-transform hover:scale-105 cursor-pointer shrink-0"
          id="admin-manual-credit-btn"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Manual Balance Credit</span>
        </button>
      </div>

      {/* Overview Analytics Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-inner">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold mb-1">
            <span>Total Approved Deposits</span>
            <ArrowDownCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg sm:text-2xl font-black text-emerald-400">
            {currencySign}{totalPlatformDeposits.toLocaleString()}
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Verified cash in volume</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-inner">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold mb-1">
            <span>Pending Deposits</span>
            <AlertOctagon className="w-4 h-4 text-amber-400 animate-pulse" />
          </div>
          <div className="text-lg sm:text-2xl font-black text-amber-400">
            {pendingDepositsCount} Requests
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Awaiting admin review</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-inner">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold mb-1">
            <span>Registered Accounts</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-lg sm:text-2xl font-black text-slate-100">
            {totalUsersCount} Users
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Active platform players</p>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-inner">
          <div className="flex items-center justify-between text-slate-400 text-xs font-bold mb-1">
            <span>Banned Accounts</span>
            <Ban className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-lg sm:text-2xl font-black text-rose-400">
            {bannedUsersCount} IDs Banned
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Restricted IDs</p>
        </div>
      </div>

      {/* Main Admin Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveAdminTab('deposits')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer whitespace-nowrap ${
            activeAdminTab === 'deposits'
              ? 'bg-amber-500 text-slate-950 shadow-lg scale-105'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
          id="admin-tab-deposits"
        >
          <ArrowDownCircle className="w-4 h-4" />
          <span>DEPOSIT TRACKER ({deposits.length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('withdrawals')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer whitespace-nowrap ${
            activeAdminTab === 'withdrawals'
              ? 'bg-amber-500 text-slate-950 shadow-lg scale-105'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
          id="admin-tab-withdrawals"
        >
          <ArrowUpCircle className="w-4 h-4" />
          <span>WITHDRAWAL APPROVALS ({withdrawals.filter(w=>w.status==='pending').length})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('users')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer whitespace-nowrap ${
            activeAdminTab === 'users'
              ? 'bg-amber-500 text-slate-950 shadow-lg scale-105'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
          id="admin-tab-users"
        >
          <Users className="w-4 h-4" />
          <span>USER MANAGEMENT &amp; BAN CONTROL ({users.length - 1})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('settings')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer whitespace-nowrap ${
            activeAdminTab === 'settings'
              ? 'bg-amber-500 text-slate-950 shadow-lg scale-105'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
          id="admin-tab-settings"
        >
          <Settings className="w-4 h-4" />
          <span>PAYMENT NUMBERS &amp; NOTICES</span>
        </button>
      </div>

      {/* ---------------------------------------------------- */}
      {/* TAB 1: DEPOSITS TRACKER ("ke koto taka deposit korce") */}
      {/* ---------------------------------------------------- */}
      {activeAdminTab === 'deposits' && (
        <div className="space-y-6">
          {/* User Cumulative Deposits Summary Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl">
            <h2 className="text-sm font-black text-slate-100 uppercase tracking-wider mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Cumulative Total Deposits by User ID</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {users
                .filter(u => u.role !== 'admin')
                .map((u) => (
                  <div
                    key={u.id}
                    className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-200">{u.username}</div>
                      <div className="text-[10px] font-mono text-cyan-400">{u.id}</div>
                      <div className="text-[10px] text-slate-400">{u.phone || 'No phone'}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-emerald-400">
                        {currencySign}{u.totalDeposited.toLocaleString()}
                      </div>
                      <div className="text-[9px] text-slate-500">Total Deposited</div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Deposits Log Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search deposit by User ID, Name, or TrxID..."
                  value={depositSearch}
                  onChange={(e) => setDepositSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  id="admin-deposit-search-input"
                />
              </div>

              <div className="flex items-center gap-2">
                {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setDepositStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                      depositStatusFilter === st
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3">Deposit ID</th>
                    <th className="p-3">User ID &amp; Name</th>
                    <th className="p-3">Method</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Sender &amp; TrxID</th>
                    <th className="p-3">Time</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-900/60 font-medium">
                  {filteredDeposits.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-6 text-center text-slate-500">
                        No deposit records found.
                      </td>
                    </tr>
                  ) : (
                    filteredDeposits.map((dep) => (
                      <tr key={dep.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3 font-mono font-bold text-slate-400">{dep.id}</td>
                        <td className="p-3">
                          <div className="font-bold text-slate-100">{dep.username}</div>
                          <div className="text-[10px] text-cyan-400 font-mono">{dep.userId}</div>
                        </td>
                        <td className="p-3">
                          <span className="bg-slate-950 border border-slate-700 px-2 py-0.5 rounded font-bold text-xs text-slate-300">
                            {dep.method}
                          </span>
                        </td>
                        <td className="p-3 font-black text-emerald-400 text-sm">
                          {currencySign}{dep.amount.toLocaleString()}
                        </td>
                        <td className="p-3">
                          <div className="font-mono font-bold text-cyan-300 select-all">{dep.trxId}</div>
                          <div className="text-[10px] text-slate-400 font-mono">From: {dep.senderAccount || 'N/A'}</div>
                        </td>
                        <td className="p-3 text-slate-400 text-[11px]">{dep.createdAt}</td>
                        <td className="p-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                              dep.status === 'approved'
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                                : dep.status === 'pending'
                                ? 'bg-amber-950 text-amber-300 border border-amber-700 animate-pulse'
                                : 'bg-rose-950 text-rose-300 border border-rose-700'
                            }`}
                          >
                            {dep.status}
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-1.5">
                          {dep.status === 'pending' ? (
                            <>
                              <button
                                onClick={() => approveDeposit(dep.id)}
                                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs px-2.5 py-1 rounded-lg transition-transform hover:scale-105 cursor-pointer"
                                id={`approve-dep-btn-${dep.id}`}
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => setRejectModal({ open: true, type: 'deposit', reqId: dep.id })}
                                className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                                id={`reject-dep-btn-${dep.id}`}
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-[10px] text-slate-500 font-mono">
                              Processed
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 2: WITHDRAWAL APPROVALS ("withdraw admin panel theke approve korte hobe") */}
      {/* ---------------------------------------------------- */}
      {activeAdminTab === 'withdrawals' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
          <h2 className="text-sm font-black text-slate-100 uppercase tracking-wider flex items-center justify-between">
            <span>Withdrawal Requests Queue</span>
            <span className="text-xs text-amber-400 font-normal">
              Note: Rejecting a request refunds the amount back to user's wallet.
            </span>
          </h2>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">User &amp; Phone</th>
                  <th className="p-3">Method &amp; Account</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Time</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Admin Note</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-slate-900/60 font-medium">
                {withdrawals.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-slate-500">
                      No withdrawal requests in record.
                    </td>
                  </tr>
                ) : (
                  withdrawals.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-mono text-slate-400">{w.id}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-100">{w.username}</div>
                        <div className="text-[10px] text-cyan-400 font-mono">{w.userId}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-amber-300">{w.method}</div>
                        <div className="text-[10px] text-slate-300 font-mono font-bold select-all">{w.accountNumber}</div>
                      </td>
                      <td className="p-3 font-black text-cyan-300 text-sm">
                        {currencySign}{w.amount.toLocaleString()}
                      </td>
                      <td className="p-3 text-slate-400 text-[11px]">{w.createdAt}</td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            w.status === 'approved'
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                              : w.status === 'pending'
                              ? 'bg-amber-950 text-amber-300 border border-amber-700'
                              : 'bg-rose-950 text-rose-300 border border-rose-700'
                          }`}
                        >
                          {w.status}
                        </span>
                      </td>
                      <td className="p-3 text-[11px] text-slate-400 max-w-xs truncate">
                        {w.note || '—'}
                      </td>
                      <td className="p-3 text-right space-x-1.5">
                        {w.status === 'pending' ? (
                          <>
                            <button
                              onClick={() => approveWithdrawal(w.id)}
                              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs px-3 py-1 rounded-lg cursor-pointer transition-transform hover:scale-105"
                              id={`approve-withdraw-btn-${w.id}`}
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => setRejectModal({ open: true, type: 'withdrawal', reqId: w.id })}
                              className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-3 py-1 rounded-lg cursor-pointer transition-colors"
                              id={`reject-withdraw-btn-${w.id}`}
                            >
                              Reject &amp; Note
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] text-slate-500 font-mono">Processed</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 3: USER MANAGEMENT, DEMO CREATOR & BAN SYSTEM */}
      {/* ---------------------------------------------------- */}
      {activeAdminTab === 'users' && (
        <div className="space-y-6">
          {/* Demo Account Creator Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
            <h3 className="text-sm font-black text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-amber-400" />
              <span>Create Demo Account with Available Balance</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Demo Username</label>
                <input
                  type="text"
                  placeholder="e.g. player_demo1"
                  value={demoUsername}
                  onChange={(e) => setDemoUsername(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Phone Number (Login ID)</label>
                <input
                  type="text"
                  placeholder="e.g. 01700112233"
                  value={demoPhone}
                  onChange={(e) => setDemoPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Demo Password</label>
                <input
                  type="text"
                  placeholder="e.g. 123456"
                  value={demoPassword}
                  onChange={(e) => setDemoPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Available Balance ({currencySign})</label>
                <input
                  type="number"
                  value={demoBalance}
                  onChange={(e) => setDemoBalance(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <button
              onClick={() => {
                if (!demoUsername.trim() || !demoPhone.trim()) {
                  alert('Please enter Demo Username and Phone Number!');
                  return;
                }
                const res = createDemoUser(demoUsername, demoPhone, demoPassword, demoBalance);
                if (res.success) {
                  alert(res.message);
                  setDemoUsername('');
                  setDemoPhone('');
                  setDemoPassword('123456');
                  setDemoBalance(10000);
                } else {
                  alert(res.message);
                }
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-extrabold text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              id="create-demo-user-btn"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Demo Account Now</span>
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by User ID, Name or Phone..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  id="admin-user-search-input"
                />
              </div>

              <div className="flex items-center gap-2">
                {(['all', 'active', 'banned'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setUserStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                      userStatusFilter === st
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="p-3">User ID</th>
                    <th className="p-3">Username / Phone / Pass</th>
                    <th className="p-3">Bound Wallet</th>
                    <th className="p-3">Balance</th>
                    <th className="p-3">Turnover (Req / Done)</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-900/60 font-medium">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-slate-500">
                        No user accounts found.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((usr) => (
                      <tr key={usr.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-3 font-mono font-bold text-cyan-400">{usr.id}</td>
                        <td className="p-3">
                          <div className="font-bold text-slate-100 flex items-center gap-1.5">
                            <span>{usr.username}</span>
                            {usr.isDemo && (
                              <span className="bg-amber-500/20 border border-amber-500/50 text-amber-300 text-[9px] font-black px-1.5 py-0.2 rounded">DEMO</span>
                            )}
                          </div>
                          <div className="text-[10px] text-amber-300 font-mono">📱 {usr.phone || 'No phone'}</div>
                          <div className="text-[10px] text-slate-400 font-mono">🔑 Pass: <span className="text-white bg-slate-950 px-1 rounded border border-slate-800">{usr.password || '123456'}</span></div>
                        </td>
                        <td className="p-3">
                          {usr.boundWallet ? (
                            <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 border border-emerald-700/60 px-2 py-0.5 rounded block w-fit">
                              {usr.boundWallet.method}: {usr.boundWallet.number}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500 italic">Not bound</span>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="font-black text-emerald-400 text-sm">
                            {currencySign}{usr.balance.toLocaleString()}
                          </div>
                          <button
                            onClick={() => {
                              setCreditTargetUserId(usr.id);
                              setManualCreditModal(true);
                            }}
                            className="text-[9px] text-cyan-400 hover:underline mt-0.5 font-bold cursor-pointer"
                          >
                            💰 Add/Subtract Balance
                          </button>
                        </td>
                        <td className="p-3">
                          <div className="text-[11px] font-bold text-slate-200">
                            Req: <span className="text-amber-400">{currencySign}{(usr.turnoverRequired || 0).toLocaleString()}</span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Done: <span className="text-emerald-400">{currencySign}{(usr.turnoverCompleted || 0).toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <button
                              onClick={() => {
                                const newReq = prompt(`Enter new required turnover for ${usr.username}:`, String(usr.turnoverRequired || 500));
                                if (newReq !== null) {
                                  const val = parseInt(newReq, 10);
                                  if (!isNaN(val)) {
                                    updateUserTurnover(usr.id, val);
                                    alert(`Turnover requirement updated to ৳${val}`);
                                  }
                                }
                              }}
                              className="text-[9px] text-cyan-400 hover:underline font-bold cursor-pointer"
                            >
                              ✏️ Edit Turnover
                            </button>
                            <button
                              onClick={() => {
                                updateUserTurnover(usr.id, 0);
                                alert(`Turnover requirement cleared for ${usr.username}`);
                              }}
                              className="text-[9px] text-rose-400 hover:underline font-bold cursor-pointer"
                            >
                              ❌ Clear
                            </button>
                          </div>
                        </td>
                        <td className="p-3">
                          {usr.isBanned ? (
                            <span className="bg-rose-950 text-rose-300 border border-rose-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 w-fit">
                              <Ban className="w-3 h-3" />
                              BANNED
                            </span>
                          ) : (
                            <span className="bg-emerald-950 text-emerald-300 border border-emerald-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 w-fit">
                              <CheckCircle2 className="w-3 h-3" />
                              ACTIVE
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right space-x-2">
                          {usr.isBanned ? (
                            <button
                              onClick={() => toggleBanUser(usr.id)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-xs px-3 py-1.5 rounded-lg transition-transform hover:scale-105 cursor-pointer shadow-md"
                              id={`unban-user-btn-${usr.id}`}
                            >
                              UNBAN ID
                            </button>
                          ) : (
                            <button
                              onClick={() => setBanModal({ open: true, user: usr })}
                              className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs px-3 py-1.5 rounded-lg transition-transform hover:scale-105 cursor-pointer flex items-center gap-1 ml-auto shadow-md"
                              id={`ban-user-btn-${usr.id}`}
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>BAN ID</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 4: AGENT PAYMENT NUMBERS & NOTICES SETTINGS */}
      {/* ---------------------------------------------------- */}
      {activeAdminTab === 'settings' && (
        <form onSubmit={handleSavePaymentNumbers} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl max-w-2xl space-y-5">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-sm font-black text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <Settings className="w-4 h-4 text-amber-400" />
              <span>Agent Payment Numbers &amp; Cash Out Instructions</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              "deposit e age theke kono number dekhabe na admin panel theke number zeta deowa thakbe oita dekhabe ar cash out na send money oitao bole deowa hobe"
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* bKash */}
            <div className="bg-slate-950 p-3 rounded-xl border border-pink-900/40 space-y-2">
              <label className="block text-xs font-bold text-pink-400">bKash Configuration</label>
              <input
                type="text"
                placeholder="Agent Number"
                value={bKashConfig.number}
                onChange={(e) => setBKashConfig({ ...bKashConfig, number: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-100"
              />
              <select
                value={bKashConfig.type}
                onChange={(e) => setBKashConfig({ ...bKashConfig, type: e.target.value as any })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-amber-300 font-bold"
              >
                <option value="Cash Out">Cash Out</option>
                <option value="Send Money">Send Money</option>
                <option value="Agent Cash In">Agent Cash In</option>
              </select>
            </div>

            {/* Nagad */}
            <div className="bg-slate-950 p-3 rounded-xl border border-orange-900/40 space-y-2">
              <label className="block text-xs font-bold text-orange-400">Nagad Configuration</label>
              <input
                type="text"
                placeholder="Agent Number"
                value={nagadConfig.number}
                onChange={(e) => setNagadConfig({ ...nagadConfig, number: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-100"
              />
              <select
                value={nagadConfig.type}
                onChange={(e) => setNagadConfig({ ...nagadConfig, type: e.target.value as any })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-amber-300 font-bold"
              >
                <option value="Send Money">Send Money</option>
                <option value="Cash Out">Cash Out</option>
                <option value="Agent Cash In">Agent Cash In</option>
              </select>
            </div>

            {/* Rocket */}
            <div className="bg-slate-950 p-3 rounded-xl border border-purple-900/40 space-y-2">
              <label className="block text-xs font-bold text-purple-400">Rocket Configuration</label>
              <input
                type="text"
                placeholder="Agent Number"
                value={rocketConfig.number}
                onChange={(e) => setRocketConfig({ ...rocketConfig, number: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-100"
              />
              <select
                value={rocketConfig.type}
                onChange={(e) => setRocketConfig({ ...rocketConfig, type: e.target.value as any })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-amber-300 font-bold"
              >
                <option value="Cash Out">Cash Out</option>
                <option value="Send Money">Send Money</option>
              </select>
            </div>

            {/* Upay */}
            <div className="bg-slate-950 p-3 rounded-xl border border-blue-900/40 space-y-2">
              <label className="block text-xs font-bold text-blue-400">Upay Configuration</label>
              <input
                type="text"
                placeholder="Agent Number"
                value={upayConfig.number}
                onChange={(e) => setUpayConfig({ ...upayConfig, number: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-100"
              />
              <select
                value={upayConfig.type}
                onChange={(e) => setUpayConfig({ ...upayConfig, type: e.target.value as any })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-amber-300 font-bold"
              >
                <option value="Send Money">Send Money</option>
                <option value="Cash Out">Cash Out</option>
              </select>
            </div>
          </div>

          {/* USDT */}
          <div className="bg-slate-950 p-3 rounded-xl border border-emerald-900/40 space-y-2">
            <label className="block text-xs font-bold text-emerald-400">USDT TRC20 Wallet Address</label>
            <input
              type="text"
              placeholder="TRC20 Wallet Address"
              value={usdtConfig.number}
              onChange={(e) => setUsdtConfig({ ...usdtConfig, number: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-100"
            />
          </div>

          {/* Global Withdraw Notice */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <label className="block text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              <span>Withdrawal Modal Global Notice (উইথড্র নোটিশ)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. উইথড্র সফল হতে ৫-১০ মিনিট সময় লাগতে পারে।"
              value={withdrawNoticeInput}
              onChange={(e) => setWithdrawNoticeInput(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
            />
            <p className="text-[10px] text-slate-500">
              * This note will be shown to users inside the Withdrawal Modal.
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs py-3.5 rounded-xl shadow-lg transition-transform hover:scale-[1.01] cursor-pointer"
            id="save-settings-btn"
          >
            SAVE CONFIGURATION &amp; AGENT NUMBERS
          </button>
        </form>
      )}

      {/* BAN CONFIRMATION MODAL */}
      {banModal.open && banModal.user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-rose-500/50 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-500 font-extrabold text-base">
              <Ban className="w-6 h-6 animate-bounce" />
              <span>CONFIRM BAN FOR USER ID: {banModal.user.id}</span>
            </div>

            <p className="text-xs text-slate-300">
              Are you sure you want to ban user <strong className="text-white">{banModal.user.username}</strong>?
              This will block all game bets, deposit requests, and login access immediately.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1">
                Reason for Ban (Optional)
              </label>
              <input
                type="text"
                value={banReasonInput}
                onChange={(e) => setBanReasonInput(e.target.value)}
                placeholder="e.g. Duplicate wallet number / Fraudulent activity"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setBanModal({ open: false, user: null })}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmBanToggle}
                className="bg-rose-600 hover:bg-rose-500 text-white font-black text-xs px-5 py-2 rounded-xl shadow-lg cursor-pointer"
                id="confirm-ban-action-btn"
              >
                CONFIRM BAN
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECT MODAL WITH NOTE */}
      {rejectModal.open && rejectModal.reqId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-rose-500/50 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-400 font-extrabold text-base">
              <XCircle className="w-5 h-5 text-rose-500" />
              <span>
                {rejectModal.type === 'deposit' ? 'Reject Deposit Request' : 'Reject Withdrawal Request'}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Rejection Reason / Note to User (রিজেক্ট করার কারণ)
              </label>
              <input
                type="text"
                required
                value={rejectNoteInput}
                onChange={(e) => setRejectNoteInput(e.target.value)}
                placeholder="e.g. ভুল ওয়ালেট নাম্বার / ট্রানজেকশন আইডি মেলেনি"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectModal({ open: false, type: 'deposit', reqId: null })}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmRequestReject}
                className="bg-rose-600 hover:bg-rose-500 text-white font-black text-xs px-5 py-2 rounded-xl shadow-lg cursor-pointer"
                id="confirm-reject-action-btn"
              >
                {rejectModal.type === 'deposit' ? 'CONFIRM REJECT' : 'REJECT & REFUND'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANUAL CREDIT MODAL */}
      {manualCreditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <form onSubmit={handleManualCreditSubmit} className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-emerald-400" />
                <span>Manual Admin Balance Credit</span>
              </h3>
              <button
                type="button"
                onClick={() => setManualCreditModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Select User</label>
              <select
                value={creditTargetUserId}
                onChange={(e) => setCreditTargetUserId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-cyan-300 focus:outline-none"
              >
                <option value="">-- Choose User ID --</option>
                {users
                  .filter(u => u.role !== 'admin')
                  .map(u => (
                    <option key={u.id} value={u.id}>
                      {u.id} - {u.username} (Bal: {currencySign}{u.balance})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Credit Amount ({selectedCurrency})</label>
              <input
                type="number"
                required
                value={creditAmount}
                onChange={(e) => setCreditAmount(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-extrabold text-emerald-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Note / Reason</label>
              <input
                type="text"
                value={creditNote}
                onChange={(e) => setCreditNote(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs py-3 rounded-xl shadow-lg cursor-pointer"
            >
              CREDIT USER BALANCE
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

