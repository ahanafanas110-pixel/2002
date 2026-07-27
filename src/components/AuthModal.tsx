import React, { useState } from 'react';
import { X, KeyRound, User, Phone, AlertCircle, Gift, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, login, register } = useApp();

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const [regUsername, setRegUsername] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [referredByCode, setReferredByCode] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!authModalOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const res = login(loginId, loginPass);
    if (res.success) {
      setAuthModalOpen(false);
      setLoginId('');
      setLoginPass('');
    } else {
      setErrorMsg(res.message);
      // Auto redirect to register tab if user doesn't exist
      if (res.message.toLowerCase().includes('not found') || res.message.includes('পাওয়া যায়নি')) {
        setTimeout(() => {
          setTab('register');
          setErrorMsg('একাউন্ট পাওয়া যায়নি! অনুগ্রহ করে আগে সঠিক তথ্য দিয়ে রেজিস্ট্রেশন করুন।');
        }, 900);
      }
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!regUsername.trim() || !regPhone.trim()) {
      setErrorMsg('মোবাইল নাম্বার ও ইউজারনেম আবশ্যক! (Username & Phone required)');
      return;
    }

    if (!regPassword || regPassword.length < 4) {
      setErrorMsg('পাসওয়ার্ড কমপক্ষে ৪ ডিজিট বা অক্ষরের হতে হবে! (Password must be at least 4 characters)');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMsg('পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না! (Passwords do not match)');
      return;
    }

    const res = register(regUsername, regPhone, regPassword, referredByCode);
    if (res.success) {
      alert(res.message);
      setAuthModalOpen(false);
      setRegUsername('');
      setRegPhone('');
      setRegPassword('');
      setRegConfirmPassword('');
      setReferredByCode('');
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[90vh]">
        {/* Header Tabs */}
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => { setTab('login'); setErrorMsg(null); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                tab === 'login'
                  ? 'bg-silver-gradient text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="auth-tab-login"
            >
              LOGIN
            </button>
            <button
              onClick={() => { setTab('register'); setErrorMsg(null); }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                tab === 'register'
                  ? 'bg-silver-gradient text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              id="auth-tab-register"
            >
              REGISTER
            </button>
          </div>

          <button
            onClick={() => setAuthModalOpen(false)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <div className="p-5 sm:p-6 bg-[#12141a] space-y-4 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="bg-rose-950/90 border border-rose-500/50 p-3 rounded-xl flex items-center gap-2 text-rose-200 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  User ID / Phone / Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="Enter ID, Phone or Username"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    id="login-id-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    id="login-password-input"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-black text-sm py-3 rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
                id="login-submit-btn"
              >
                SIGN IN
              </button>

              <div className="pt-2 text-center border-t border-slate-800">
                <p className="text-xs text-slate-400 mb-2">একাউন্ট নেই? রেজিস্ট্রেশন করে জিতে নিন ৳৫০০ বোনাস!</p>
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    setErrorMsg(null);
                  }}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs py-2.5 rounded-xl border border-amber-500/30 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  id="switch-to-register-btn"
                >
                  <Gift className="w-4 h-4 text-amber-400" />
                  <span>নতুন একাউন্ট রেজিস্ট্রেশন করুন (REGISTER)</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Username <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="Create a username..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    id="register-username-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Phone Number <span className="text-rose-400">* (1 টি নাম্বারে ১ টি আইডি)</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="e.g. 01700000000"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    id="register-phone-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Set Password <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Set password (min 4 chars)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    id="register-password-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Confirm Password <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    id="register-confirm-password-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Referral Code (Optional)
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={referredByCode}
                    onChange={(e) => setReferredByCode(e.target.value)}
                    placeholder="Friend's User ID (e.g. USER-8821)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    id="register-ref-input"
                  />
                </div>
              </div>

              <div className="bg-amber-950/60 p-3 rounded-xl border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
                <Gift className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>৳500 BONUS TASK:</strong> ২ জন বন্ধুকে শেয়ার ও Withdrawal Wallet যুক্ত করলেই পাবেন <strong>৳500 ফ্রি বোনাস!</strong>
                </span>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 text-slate-950 font-black text-sm py-3 rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
                id="register-submit-btn"
              >
                REGISTER NEW ACCOUNT
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

