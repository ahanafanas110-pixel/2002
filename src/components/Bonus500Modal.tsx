import React, { useState } from 'react';
import { Gift, X, Users, Wallet, CheckCircle2, Copy, Sparkles, AlertCircle, ArrowRight, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Bonus500Modal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { currentUser, bindWithdrawWallet, setAuthModalOpen } = useApp();

  const [walletMethod, setWalletMethod] = useState<'bKash' | 'Nagad' | 'Rocket'>('bKash');
  const [walletNumInput, setWalletNumInput] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [bindError, setBindError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isGuest = !currentUser;
  const task1Done = currentUser ? (currentUser.referredCount || 0) >= 2 : false;
  const task2Done = currentUser ? !!currentUser.boundWallet && currentUser.boundWallet.number.trim().length > 0 : false;
  const allTasksDone = task1Done && task2Done;

  const handleCopyRefCode = () => {
    if (!currentUser) return;
    navigator.clipboard.writeText(currentUser.id);
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 2000);
  };

  const handleBindWallet = (e: React.FormEvent) => {
    e.preventDefault();
    setBindError(null);

    if (!walletNumInput || walletNumInput.trim().length < 11) {
      setBindError('সঠিক ১১ ডিজিট ওয়ালেট নাম্বার লিখুন! (e.g. 01700000000)');
      return;
    }

    const res = bindWithdrawWallet(walletMethod, walletNumInput.trim());
    if (res.success) {
      setWalletNumInput('');
      alert(res.message);
    } else {
      setBindError(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md bg-slate-900 border border-amber-500/60 rounded-2xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[90vh]">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 p-4 border-b border-amber-500/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 rounded-xl shadow-lg">
              <Gift className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base sm:text-lg font-black text-amber-300">
                  ৳500 FREE WELCOME BONUS
                </h2>
                <span className="bg-amber-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded uppercase">
                  NO DEPOSIT
                </span>
              </div>
              <p className="text-[11px] text-slate-300 font-medium">
                কোন ডিপোজিট ছাড়াই বিনামূল্যে জিতে নিন ৳৫০০ নগদ টাকা!
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1 bg-[#10131a]">
          
          {/* Guest Greeting Banner */}
          {isGuest ? (
            <div className="bg-gradient-to-br from-amber-950/80 via-slate-900 to-amber-900/60 border border-amber-500/40 p-4 rounded-xl text-center space-y-3">
              <Sparkles className="w-8 h-8 text-amber-400 mx-auto animate-bounce" />
              <h3 className="text-base font-black text-amber-300">
                🎉 এখনই রেজিস্ট্রেশন করে জিতে নিন ৳৫০০!
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                কোনো ডিপোজিট করতে হবে না! সাইটটিতে একাউন্ট খুলে ২টি সহজ কাজ সম্পন্ন করলেই সাথে সাথে আপনার ব্যালেন্স এ <strong>৳৫০০ ক্যাশ</strong> যুক্ত হবে।
              </p>

              <button
                onClick={() => {
                  onClose();
                  setAuthModalOpen(true);
                }}
                className="w-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 text-slate-950 font-black text-sm py-3 rounded-xl shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>রেজিস্ট্রেশন করুন ও ৳৫০০ নিন</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : currentUser.bonus500Claimed ? (
            <div className="bg-emerald-950/80 border border-emerald-500/50 p-4 rounded-xl text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-base font-black text-emerald-300">🎉 ৳500 BONUS CLAIMED!</h3>
              <p className="text-xs text-emerald-200">
                আপনার ওয়ালেটে ৳৫০০ বোনাস ক্যাশ যোগ করা হয়েছে। গেম খেলে টার্নওভার পূরণ করে উইথড্র করুন।
              </p>
            </div>
          ) : (
            <div className="bg-amber-950/40 border border-amber-500/30 p-3 rounded-xl text-xs text-amber-200 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              <span>
                নিচের ২টি টাস্ক সম্পন্ন করলেই সাথে সাথে আপনার ওয়ালেটে <strong>৳৫০০ টাকা</strong> জমা হবে!
              </span>
            </div>
          )}

          {/* TASK 1: Refer 2 Friends */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-cyan-950 text-cyan-400 rounded-lg">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-100">
                    TASK 1: ২ জন বন্ধুকে রেফার করুন
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    Invite 2 Friends using your referral ID
                  </p>
                </div>
              </div>

              {task1Done ? (
                <span className="bg-emerald-950 border border-emerald-700 text-emerald-300 font-extrabold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  DONE (2/2)
                </span>
              ) : (
                <span className="bg-amber-950 border border-amber-700 text-amber-300 font-extrabold text-[10px] px-2 py-0.5 rounded-full">
                  PROGRESS ({currentUser ? currentUser.referredCount || 0 : 0}/2)
                </span>
              )}
            </div>

            {/* Refer code copy widget */}
            {currentUser ? (
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between gap-2">
                <div className="text-xs font-mono font-bold text-cyan-300">
                  Referral Code: <span className="text-white bg-slate-950 px-2 py-0.5 rounded border border-slate-700">{currentUser.id}</span>
                </div>
                <button
                  onClick={handleCopyRefCode}
                  className="px-2.5 py-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-[11px] rounded-md transition-all flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedMsg ? 'COPIED!' : 'COPY'}</span>
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 italic">
                * রেফারেল কোড পেতে একাউন্টে লগইন করুন
              </p>
            )}
          </div>

          {/* TASK 2: Bind Withdrawal Wallet */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-emerald-950 text-emerald-400 rounded-lg">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-100">
                    TASK 2: উইথড্র ওয়ালেট যুক্ত করুন
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    Add bKash or Nagad Withdrawal Wallet Number
                  </p>
                </div>
              </div>

              {task2Done ? (
                <span className="bg-emerald-950 border border-emerald-700 text-emerald-300 font-extrabold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  BOUND
                </span>
              ) : (
                <span className="bg-rose-950 border border-rose-700 text-rose-300 font-extrabold text-[10px] px-2 py-0.5 rounded-full">
                  NOT ADDED
                </span>
              )}
            </div>

            {currentUser ? (
              task2Done ? (
                <div className="bg-slate-900 p-2.5 rounded-lg border border-emerald-800/40 text-xs text-emerald-300 font-mono font-bold flex items-center justify-between">
                  <span>
                    {currentUser.boundWallet?.method}: {currentUser.boundWallet?.number}
                  </span>
                  <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded">
                    VERIFIED
                  </span>
                </div>
              ) : (
                <form onSubmit={handleBindWallet} className="space-y-2 pt-1">
                  {bindError && (
                    <div className="text-[11px] text-rose-300 bg-rose-950/80 p-2 rounded border border-rose-800 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{bindError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    {(['bKash', 'Nagad', 'Rocket'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setWalletMethod(m)}
                        className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                          walletMethod === m
                            ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
                            : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      placeholder="e.g. 01711002233"
                      value={walletNumInput}
                      onChange={(e) => setWalletNumInput(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 text-slate-950 font-black text-xs px-4 py-2 rounded-xl shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
                    >
                      BIND NOW
                    </button>
                  </div>
                </form>
              )
            ) : (
              <p className="text-[11px] text-slate-400 italic">
                * বিকাশ বা নগদ ওয়ালেট এড করতে আগে সাইন-আপ করুন
              </p>
            )}
          </div>

          {/* Action Button */}
          {currentUser && !currentUser.bonus500Claimed && (
            <div className="pt-2">
              {allTasksDone ? (
                <button
                  onClick={() => {
                    alert('🎉 ৳500 Welcome Bonus added to your wallet successfully!');
                    onClose();
                  }}
                  className="w-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:from-emerald-300 text-slate-950 font-black text-sm py-3.5 rounded-xl shadow-xl flex items-center justify-center gap-2 animate-pulse cursor-pointer"
                >
                  <Sparkles className="w-5 h-5 text-slate-950" />
                  <span>CLAIM ৳500 CASH BONUS NOW</span>
                </button>
              ) : (
                <div className="text-center space-y-2">
                  <p className="text-[11px] text-slate-400">
                    বোনাস পাওয়ার জন্য উপরের ২টি টাস্ক পূরণ করুন (২ জনকে রেফার করুন + ওয়ালেট যুক্ত করুন)
                  </p>
                  <button
                    onClick={onClose}
                    className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    CLOSE &amp; CONTINUE TO SITE
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

