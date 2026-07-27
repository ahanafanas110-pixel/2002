import React, { useState } from 'react';
import { X, Copy, CheckCircle2, ArrowDownCircle, ShieldCheck, AlertCircle, Zap, ArrowRight, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DepositRequest } from '../types';

export const DepositModal: React.FC = () => {
  const {
    depositModalOpen,
    setDepositModalOpen,
    paymentNumbers,
    submitDeposit,
    selectedCurrency,
    currentUser
  } = useApp();

  const [step, setStep] = useState<1 | 2>(1); // Step 1: Select Amount First, Step 2: Pay & Enter TrxID
  const [amount, setAmount] = useState<number>(500);
  const [selectedMethod, setSelectedMethod] = useState<DepositRequest['method']>('bKash');
  const [trxId, setTrxId] = useState<string>('');
  const [senderAccount, setSenderAccount] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  if (!depositModalOpen) return null;

  const currencySign = selectedCurrency === 'BDT' ? '৳' : selectedCurrency === 'INR' ? '₹' : selectedCurrency === 'PKR' ? '₨' : '$';

  const methods: { id: DepositRequest['method']; name: string; color: string }[] = [
    { id: 'bKash', name: 'bKash', color: 'text-pink-400' },
    { id: 'Nagad', name: 'Nagad', color: 'text-orange-400' },
    { id: 'Rocket', name: 'Rocket', color: 'text-purple-400' },
    { id: 'Upay', name: 'Upay', color: 'text-blue-400' },
    { id: 'USDT', name: 'USDT (TRC20)', color: 'text-emerald-400' },
  ];

  const getMethodConfig = () => {
    switch (selectedMethod) {
      case 'bKash': return paymentNumbers.bKash || { number: '', type: 'Cash Out' };
      case 'Nagad': return paymentNumbers.Nagad || { number: '', type: 'Send Money' };
      case 'Rocket': return paymentNumbers.Rocket || { number: '', type: 'Cash Out' };
      case 'Upay': return paymentNumbers.Upay || { number: '', type: 'Send Money' };
      case 'USDT': return paymentNumbers.usdtTrc20 || { number: '', type: 'Send Money' };
      default: return { number: '', type: 'Cash Out' };
    }
  };

  const currentConfig = getMethodConfig();

  const handleCopy = () => {
    if (!currentConfig.number) return;
    navigator.clipboard.writeText(currentConfig.number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNextStep = () => {
    if (amount <= 0 || isNaN(amount)) {
      alert('অনুগ্রহ করে সঠিক ডিপোজিট পরিমাণ লিখুন! (Enter a valid amount)');
      return;
    }
    setStep(2);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trxId.trim()) {
      alert('অনুগ্রহ করে ট্রানজেকশন আইডি (TrxID) দিন!');
      return;
    }

    submitDeposit(selectedMethod, amount, trxId, senderAccount || currentUser?.phone || '');
    setStep(1);
    setTrxId('');
    setSenderAccount('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-950 px-4 py-3.5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <ArrowDownCircle className="w-5 h-5 text-emerald-400" />
            <h2 className="font-extrabold text-base text-slate-100">
              Deposit Cash In ({step === 1 ? 'ধাপ ১: টাকা নির্বাচন' : 'ধাপ ২: পেমেন্ট ও ট্রানজেকশন'})
            </h2>
          </div>
          <button
            onClick={() => { setDepositModalOpen(false); setStep(1); }}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {currentUser?.isBanned && (
            <div className="bg-rose-950/90 border border-rose-500/50 p-3 rounded-xl flex items-center gap-2 text-rose-200 text-xs font-bold">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>আপনার আইডিটি রিস্ক কন্ট্রোল কর্তৃক ব্যান করা হয়েছে।</span>
            </div>
          )}

          {step === 1 ? (
            /* STEP 1: Select/Write Deposit Amount First */
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-cyan-950/40 via-slate-900 to-cyan-950/40 p-4 rounded-xl border border-cyan-500/30 text-center">
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider block mb-1">
                  Step 1: Enter Deposit Amount
                </span>
                <p className="text-[11px] text-slate-400">
                  আগে কত টাকা রিচার্জ করবেন তা নির্বাচন করুন বা টাইপ করুন।
                </p>
              </div>

              {/* Quick Amount Pills */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  Quick Amount Select ({selectedCurrency}):
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {[300, 500, 1000, 2000, 5000, 10000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmount(amt)}
                      className={`py-2.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        amount === amt
                          ? 'bg-silver-gradient text-slate-950 border-slate-200 shadow-md scale-105'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      {currencySign}{amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Input */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Custom Deposit Amount ({currencySign})
                </label>
                <input
                  type="number"
                  min={100}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  placeholder="Enter amount..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-base font-black text-emerald-400 focus:outline-none focus:border-cyan-500"
                  id="deposit-amount-input"
                />
              </div>

              <button
                type="button"
                onClick={handleNextStep}
                disabled={currentUser?.isBanned}
                className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 text-slate-950 font-black text-sm py-3.5 rounded-xl shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                id="deposit-next-btn"
              >
                <span>পরবর্তী ধাপে যান (Choose Payment)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* STEP 2: Show Selected Method + Admin Configured Number & Payment Type + Sender info */
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">Selected Amount</span>
                  <span className="text-lg font-black text-emerald-400">{currencySign}{amount.toLocaleString()}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Amount</span>
                </button>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  Select Payment Method:
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {methods.map((m) => {
                    const isSelected = selectedMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMethod(m.id)}
                        className={`p-2.5 rounded-xl border text-xs font-extrabold flex flex-col items-center justify-center transition-all cursor-pointer ${
                          isSelected
                            ? `bg-slate-800 border-cyan-400 ring-2 ring-cyan-500/40 ${m.color}`
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
                        }`}
                      >
                        <span>{m.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Display Admin Configured Number & Mode */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-bold">
                    Admin {selectedMethod} Number:
                  </span>
                  <span className="bg-amber-500/20 text-amber-300 text-[10px] font-black px-2.5 py-0.5 rounded border border-amber-500/30 uppercase">
                    {currentConfig.type || 'Send Money'}
                  </span>
                </div>

                {currentConfig.number ? (
                  <div className="flex items-center justify-between bg-slate-900 p-2.5 rounded-lg border border-slate-700">
                    <span className="font-mono text-sm sm:text-base font-black text-cyan-300 select-all tracking-wider">
                      {currentConfig.number}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-md flex items-center gap-1 cursor-pointer"
                    >
                      {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-slate-950" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-amber-400 italic p-2 bg-amber-950/40 rounded border border-amber-500/20">
                    * Admin has not set a number for {selectedMethod} yet. Contact Support or try another method.
                  </div>
                )}

                <div className="text-[11px] text-slate-300 font-medium pt-1">
                  📢 <strong>নির্দেশনা:</strong> উপরের {selectedMethod} নাম্বারে <strong>{currentConfig.type || 'Send Money'}</strong> মাধ্যমে ৳{amount} পাঠান।
                </div>
              </div>

              {/* Sender Phone & TrxID */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Your Sender Phone / Wallet Number <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={senderAccount}
                    onChange={(e) => setSenderAccount(e.target.value)}
                    placeholder="যে নাম্বার থেকে টাকা পাঠিয়েছেন (Sender Number)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    id="sender-number-input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Transaction ID (TrxID) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder="e.g. BK9X7281M2 or NG7A9103P4"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-mono font-bold text-cyan-300 focus:outline-none focus:border-cyan-500 uppercase"
                    id="deposit-trxid-input"
                  />
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={currentUser?.isBanned || !currentConfig.number}
                className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 text-slate-950 font-black text-sm py-3.5 rounded-xl shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                id="submit-deposit-btn"
              >
                <ArrowDownCircle className="w-5 h-5" />
                <span>CONFIRM DEPOSIT SUBMISSION</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

