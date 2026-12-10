import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface AdminLoginScreenProps {
  onBackToStorefront: () => void;
}

export const AdminLoginScreen: React.FC<AdminLoginScreenProps> = ({
  onBackToStorefront,
}) => {
  const { loginAdmin } = useStore();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = loginAdmin(pin);
    if (!ok) {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#F3EFEA] rounded-3xl border border-[#E7E0D8] shadow-xl p-7 sm:p-9 space-y-6 animate-modal-in">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#1C1917] text-[#E6C9A8] flex items-center justify-center shadow-sm">
            <Lock className="w-5 h-5" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#9A6B42] font-semibold">
            Maguva&apos;s Designing Hub
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-[#1C1917]">
            Staff &amp; Atelier Portal
          </h1>
          <p className="text-xs text-[#1C1917]/65">
            Enter your staff PIN to manage inventory, festive promo timers, reels, and orders.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Admin PIN / Password
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#9A6B42] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                autoFocus
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError(false);
                }}
                placeholder="Enter PIN (Demo: 9346)"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm tracking-widest focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
            {error && (
              <p className="text-xs text-red-700 mt-1.5">
                Incorrect PIN. Default demo PIN is <strong>9346</strong>.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-sm font-semibold hover:bg-[#9A6B42] transition-colors shadow-md cursor-pointer"
          >
            Unlock Staff Portal
          </button>
        </form>

        <div className="pt-4 border-t border-[#E7E0D8] flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#1C1917]/60">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9A6B42]" />
            <span>Demo PIN: 9346</span>
          </span>

          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center gap-1 font-semibold text-[#9A6B42] hover:text-[#1C1917] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Public Storefront</span>
          </button>
        </div>
      </div>
    </div>
  );
};
