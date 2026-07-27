import React, { useState, useEffect } from 'react';
import { X, ArrowUpCircle, AlertTriangle, ShieldCheck, Lock, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const WithdrawModal: React.FC = () => {
  const {
    withdrawModalOpen,
    setWithdrawModalOpen,
    currentUser,
    selectedCurrency,
    submitWithdrawal,
    bindWithdrawWallet,
    systemSettings
  } = useApp();

  const [method, setMethod] = useState<string>('bKash');
  const [amount, setAmount] = useState<number>(500);
  const [accountNumber, setAccountNumber] = useState<string>('');

  useEffect(() => {
    if (currentUser?.boundWallet) {
      setMethod(currentUser.boundWallet.method);
      setAccountNumber(currentUser.boundWallet.number);
    }
  }, [currentUser]);

  if (!withdrawModalOpen) return null;

  const currencySign = selectedCurrency === 'BDT' ? '৳' : selectedCurrency === 'INR' ? '₹' : selectedCurrency === 'PKR' ? '₨' : '$';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!accountNumber.trim()) {
      alert('অনুগ্রহ করে আপনার ওয়ালেট নাম্বার প্রদান করুন!');
      return;
    }
    if (amount <= 0) {
      alert('সঠিক উইথড্র পরিমাণ লিখুন!');
      return;
    }

    // Bind wallet if not bound
    if (!currentUser?.boundWallet) {
      const bindRes = bindWithdrawWallet(method, accountNumber);
      if (!bindRes.success) {
        alert(bindRes.message);
        return;
      }
    }

    const res = submitWithdrawal(method, amount, accountNumber);
    alert(res.message);
    if (res.success) {
      setWithdrawModalOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-950 px-4 py-3.5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ArrowUpCircle className="w-5 h-5 text-cyan-400" />
            <h2 className="font-extrabold text-base text-slate-100">Withdraw Funds (ক্যাশ আউট)</h2>
          </div>
          <button
            onClick={() => setWithdrawModalOpen(false)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 bg-[#12141a] overflow-y-auto flex-1">
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">উপলব্ধ ব্যালেন্স (Balance):</span>
            <span className="text-sm font-black text-emerald-400">
              {currencySign}{currentUser?.balance.toLocaleString() || 0}
            </span>
          </div>

          {/* Bound Wallet Notice */}
          {currentUser?.boundWallet ? (
            <div className="bg-emerald-950/60 p-3 rounded-xl border border-emerald-800/40 text-xs text-emerald-300 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>ওয়ালেট বাইন্ড করা আছে ({currentUser.boundWallet.method}: {currentUser.boundWallet.number || (currentUser.boundWallet as any).accountNumber})</span>
              </div>
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
            </div>
          ) : (
            <div className="bg-amber-950/60 p-3 rounded-xl border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>সতর্কতা:</strong> ১ টি ওয়ালেট নাম্বার কেবল ১ টি আইডিতেই ব্যবহারযোগ্য। অন্য আইডির ওয়ালেট দিলে আইডি স্বয়ংক্রিয়ভাবে ব্যান (Auto Ban) হবে।
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-2 uppercase">
              Withdrawal Method
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['bKash', 'Nagad', 'Rocket', 'Upay', 'USDT'].map((m) => (
                <button
                  key={m}
                  type="button"
                  disabled={Boolean(currentUser?.boundWallet)}
                  onClick={() => setMethod(m)}
                  className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    method === m
                      ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-black shadow-md'
                      : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Receiving Wallet / Phone Number
            </label>
            <input
              type="text"
              required
              disabled={Boolean(currentUser?.boundWallet)}
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="e.g. 01700000000"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-mono font-bold text-cyan-300 focus:outline-none focus:border-cyan-500 disabled:opacity-75"
              id="withdraw-account-input"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              Withdrawal Amount ({selectedCurrency})
            </label>
            <input
              type="number"
              required
              min={100}
              max={currentUser?.balance || 500000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-extrabold text-cyan-300 focus:outline-none focus:border-cyan-500"
              id="withdraw-amount-input"
            />
          </div>

          <button
            type="submit"
            disabled={currentUser?.isBanned}
            className="w-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-teal-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-sm py-4 rounded-xl shadow-xl transition-all active:scale-95 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
            id="withdraw-submit-btn"
          >
            <ArrowUpCircle className="w-5 h-5 text-slate-950" />
            <span>WITHDRAW NOW (উইথড্র করুন)</span>
          </button>
        </form>
      </div>
    </div>
  );
};

