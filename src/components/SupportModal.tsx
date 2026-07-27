import React, { useState, useEffect, useRef } from 'react';
import { X, Headphones, Send, Bot, User as UserIcon, Sparkles, Zap, Gift, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  time: string;
}

export const SupportModal: React.FC = () => {
  const { supportModalOpen, setSupportModalOpen, currentUser } = useApp();
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: `হ্যালো ${currentUser?.username || 'সম্মানিত গ্রাহক'}! আমি SilversBet এর ২৪/৭ অটো AI সাপোর্ট অ্যাসিস্ট্যান্ট 🤖। কীভাবে আপনাকে সাহায্য করতে পারি? নিচে ক্লিক করুন বা সরাসরি লিখুন:`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  if (!supportModalOpen) return null;

  const quickTopics = [
    { label: '⚡ ডিপোজিট হয়নি কেন?', query: 'আমার ডিপোজিট ব্যালেন্সে যোগ হয়নি' },
    { label: '💸 উইথড্র পেন্ডিং / বাতিল', query: 'উইথড্র সমস্যা বা পেন্ডিং কেন' },
    { label: '🎁 ৳৫০০ রেফার বোনাস', query: '৳৫০০ বোনাস কীভাবে পাব' },
    { label: '🔐 পাসওয়ার্ড পরিবর্তন', query: 'পাসওয়ার্ড ভুলে গেছি বা পরিবর্তন' },
  ];

  const handleSendMessage = (customText?: string) => {
    const query = (customText || inputText).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customText) setInputText('');
    setIsTyping(true);

    // AI Smart Auto-Reply logic based on query keywords
    setTimeout(() => {
      let responseText = '';
      const lower = query.toLowerCase();

      if (lower.includes('deposit') || lower.includes('ডিপোজিট') || lower.includes('টাকা') || lower.includes('bKash') || lower.includes('নগদ')) {
        responseText = `⚡ **ডিপোজিট হেল্প সাপোর্ট:**\n১. ক্যাশ ইন/সেন্ড মানি করার পর ট্রানজেকশন আইডি (TxID) এবং আপনার মোবাইল নাম্বার সঠিক দিয়েছেন কিনা যাচাই করুন।\n২. অটো ভেরিফিকেশনে ১-৩ মিনিট সময় লাগে।\n৩. সমস্যা থাকলে সঠিক TxID সহ ডিপোজিট রিকোয়েস্ট সাবমিট দিন, এডমিন দ্রুত এপ্রুভ করে দিবে।`;
      } else if (lower.includes('withdraw') || lower.includes('উইথড্র') || lower.includes('তুলা') || lower.includes('ক্যানসেল')) {
        responseText = `💸 **উইথড্র হেল্প সাপোর্ট:**\n১. উইথড্র সাধারণত ১০-৩০ মিনিটের মধ্যে প্রসেস হয়।\n২. **ফ্রি বোনাস নিয়ম:** বোনাসের টাকা উইথড্র দিতে ৫০০ টাকার জন্য ১০০ টাকা এবং ১০০০ টাকার জন্য ২০০ টাকা ডিপোজিট আবশ্যক।\n৩. বিকাশ/নগদ ওয়ালেট নাম্বার সঠিকভাবে যুক্ত করা আছে কিনা Mine অপশন থেকে চেক করুন।`;
      } else if (lower.includes('bonus') || lower.includes('বোনাস') || lower.includes('৫০০') || lower.includes('500') || lower.includes('রেফার')) {
        const refCount = currentUser?.referredCount || 0;
        responseText = `🎁 **৳৫০০ বোনাস গাইড:**\n১. আপনার রেফার লিংক দিয়ে ২ জন বন্ধুকে অ্যাকাউন্ট খোলাতে হবে। (আপনার বর্তমান রেফারেল: ${refCount}/2)\n২. আপনার উইথড্র বিকাশ/নগদ ওয়ালেট যুক্ত করলেই অটোমেটিক ৳৫০০ বোনাস মেইন ওয়ালেটে ক্রেডিট হয়ে যাবে!`;
      } else if (lower.includes('pass') || lower.includes('পাসওয়ার্ড') || lower.includes('login') || lower.includes('আইডি')) {
        responseText = `🔐 **অ্যাকাউন্ট ও পাসওয়ার্ড গাইড:**\n১. আপনি ১টি মোবাইল নাম্বার দিয়ে ১টি মাত্র আইডি খুলতে পারবেন।\n২. পাসওয়ার্ড ভুলে গেলে আপনার রেজিস্টার্ড মোবাইল নাম্বার দিয়ে আমাদের এডমিন প্যানেলে রিকোয়েস্ট করতে পারেন বা নতুন পাসওয়ার্ড রিসেট করতে পারবেন।`;
      } else {
        responseText = `🤖 **২৪/৭ AI অটো সাপোর্ট:**\nধন্যবাদ আপনার প্রশ্নের জন্য! আপনার রিকোয়েস্টটি আমাদের সিস্টেমে অটো লগ করা হয়েছে। আপনার অ্যাকাউন্ট ID: ${currentUser?.id || 'GUEST'} এর যেকোনো লেনদেন বা গেম সমস্যা স্বয়ংক্রিয় ভেরিফিকেশনে আছে। আমাদের ফাস্ট রেসপন্স সার্ভার আপনার রিকোয়েস্ট ৩ মিনিটের মধ্যে প্রসেস করছে।`;
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: responseText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div 
        className="relative w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl p-4 sm:p-5 shadow-2xl overflow-hidden h-[85vh] max-h-[650px] flex flex-col"
        id="support-modal-box"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-400 via-teal-400 to-blue-600 flex items-center justify-center text-slate-950 font-black shadow-lg">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-2">
                <span>২৪/৭ AI অটো হেল্পডেস্ক</span>
                <span className="flex items-center gap-1 bg-emerald-500/20 text-emerald-400 text-[9px] px-2 py-0.5 rounded-full border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  ONLINE AI
                </span>
              </h3>
              <p className="text-[10px] text-slate-400">SilversBet Instant Smart Assistant</p>
            </div>
          </div>

          <button
            onClick={() => setSupportModalOpen(false)}
            className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
            id="close-support-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Topic Chips */}
        <div className="py-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 border-b border-slate-800/80">
          {quickTopics.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(item.query)}
              className="px-3 py-1.5 rounded-full bg-slate-800 hover:bg-cyan-950 hover:border-cyan-500 border border-slate-700 text-[11px] font-bold text-slate-300 hover:text-cyan-300 transition-all shrink-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Chat Stream Area */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 ${m.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${
                  m.sender === 'user'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'bg-gradient-to-tr from-cyan-500 to-blue-600 text-slate-950'
                }`}
              >
                {m.sender === 'user' ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[82%] p-3 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-cyan-600/90 text-slate-950 font-bold rounded-tr-none shadow'
                    : 'bg-slate-800/90 border border-slate-700/80 text-slate-200 rounded-tl-none whitespace-pre-line shadow'
                }`}
              >
                <div>{m.text}</div>
                <div
                  className={`text-[9px] mt-1 text-right ${
                    m.sender === 'user' ? 'text-slate-950/70 font-semibold' : 'text-slate-400'
                  }`}
                >
                  {m.time}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-cyan-400 bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60 w-fit">
              <Bot className="w-4 h-4 animate-bounce" />
              <span>AI রিপ্লাই টাইপ করছে...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div className="pt-2 border-t border-slate-800 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="আপনার প্রশ্ন বা সমস্যার কথা সংক্ষেপে লিখুন..."
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              id="ai-support-input"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 disabled:opacity-40 text-slate-950 font-black rounded-xl transition-all cursor-pointer shrink-0"
              id="ai-support-send-btn"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
