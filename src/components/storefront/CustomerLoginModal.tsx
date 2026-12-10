import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { normalizeIndianPhone } from '../../utils/formatters';

export const CustomerLoginModal: React.FC = () => {
  const {
    loginModalOpen,
    pendingAction,
    closeLoginModal,
    completeCustomerLogin,
    showToast,
  } = useStore();

  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [authProvider, setAuthProvider] = useState<'otp' | 'google'>('otp');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loginModalOpen) return;
    setStep('details');
    setOtp('');
    setError(null);
    setAuthProvider('otp');
  }, [loginModalOpen]);

  if (!loginModalOpen) return null;

  const normalizedPhone = normalizeIndianPhone(phone);
  const cleanPhone10 = normalizedPhone.clean10;

  const validateDetails = (): boolean => {
    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return false;
    }
    if (!normalizedPhone.valid) {
      setError('Please enter a valid 10-digit Indian mobile number starting with 6–9.');
      return false;
    }
    const emailClean = email.trim().toLowerCase();
    if (!emailClean.endsWith('@gmail.com') || emailClean.length < 11) {
      setError('Please enter a valid Gmail address (e.g., name@gmail.com).');
      return false;
    }
    setError(null);
    return true;
  };

  const handleContinueToOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateDetails()) return;
    setAuthProvider('otp');
    setStep('otp');
    showToast(`Demo OTP sent to +91 ${cleanPhone10} (Code: 2012)`);
  };

  const handleGoogleQuickSignIn = () => {
    // Pre-fill demo Google account details if fields are empty, or verify directly if valid
    if (!fullName.trim() && !phone.trim() && !email.trim()) {
      setFullName('Priya Sharma');
      setPhone('9848055667');
      setEmail('priya.sharma@gmail.com');
      setAuthProvider('google');
      setError(null);
      showToast('Google profile filled — click Verify or enter your own mobile');
      return;
    }
    if (!validateDetails()) return;
    completeCustomerLogin({
      fullName,
      phone: cleanPhone10,
      email,
      authProvider: 'google',
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = otp.replace(/\D/g, '');
    if (digits.length !== 4) {
      setError('Please enter the 4-digit OTP (Demo OTP: 2012).');
      return;
    }
    completeCustomerLogin({
      fullName,
      phone: cleanPhone10,
      email,
      authProvider,
    });
  };

  const pendingDescription =
    pendingAction?.type === 'add_to_bag' || pendingAction?.type === 'buy_now'
      ? `Sign in to continue with "${pendingAction.product.title}" (${pendingAction.size})`
      : pendingAction?.type === 'book_video_call'
      ? 'Sign in to reserve your Bespoke Video-Call Consultation'
      : 'Sign in for instant WhatsApp order updates & express checkout';

  return (
    <div
      className="fixed inset-0 z-[75] bg-[#1C1917]/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={closeLoginModal}
    >
      <div
        className="w-full max-w-md bg-[#FAF8F5] rounded-3xl border border-[#E7E0D8] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-[#F3EFEA] border-b border-[#E7E0D8] flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[#9A6B42] font-semibold">
              <Sparkles className="w-3 h-3" />
              <span>Maguva&apos;s Patron Access</span>
            </p>
            <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-none">
              Client Sign-In
            </h3>
            <p className="text-xs text-[#1C1917]/70 pt-1">{pendingDescription}</p>
          </div>
          <button
            type="button"
            onClick={closeLoginModal}
            className="w-8 h-8 rounded-full hover:bg-[#E7E0D8] flex items-center justify-center text-[#1C1917] cursor-pointer shrink-0"
            aria-label="Close Sign-In Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          {step === 'details' ? (
            <>
              <form onSubmit={handleContinueToOtp} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#9A6B42] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Sravani Reddy"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    WhatsApp Mobile Number (+91) *
                  </label>
                  <div className="relative flex items-center">
                    <Phone className="w-4 h-4 text-[#9A6B42] absolute left-3.5" />
                    <span className="pl-10 pr-2 text-xs font-semibold text-[#1C1917]/70 select-none">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={14}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="98480 11223"
                      className="w-full pr-4 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                    Gmail Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#9A6B42] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="yourname@gmail.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-sm font-semibold hover:bg-[#9A6B42] transition-colors shadow-md cursor-pointer mt-1"
                >
                  Verify via Mobile OTP
                </button>
              </form>

              <div className="relative flex items-center justify-center">
                <span className="border-t border-[#E7E0D8] w-full" />
                <span className="px-3 bg-[#FAF8F5] text-[10px] uppercase tracking-widest text-[#1C1917]/50 shrink-0">
                  or
                </span>
                <span className="border-t border-[#E7E0D8] w-full" />
              </div>

              <button
                type="button"
                onClick={handleGoogleQuickSignIn}
                className="w-full py-3 px-4 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] hover:border-[#9A6B42] text-xs sm:text-sm font-semibold text-[#1C1917] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.23 1.16-3.26 0-6.02-2.2-7-5.16H1.01v3.14C3.03 21.14 7.19 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5 13.99c-.25-.73-.39-1.52-.39-2.33s.14-1.6.39-2.33V6.19H1.01C.37 7.47 0 8.91 0 10.66s.37 3.19 1.01 4.47l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.07 1.19 15.3 0 12 0 7.19 0 3.03 2.86 1.01 6.86l3.99 3.14c.98-2.96 3.74-5.25 7-5.25Z"
                  />
                </svg>
                <span>Continue with Google (Demo Quick-Fill)</span>
              </button>
            </>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-[#F3EFEA] border border-[#9A6B42]/35 text-xs space-y-1">
                <p className="font-semibold text-[#1C1917]">
                  OTP sent to +91 {cleanPhone10}
                </p>
                <p className="text-[#1C1917]/70">
                  Demo Verification Code: <strong className="text-[#9A6B42]">2012</strong> (or any
                  4 digits)
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#1C1917]">
                    Enter 4-Digit OTP *
                  </label>
                  <button
                    type="button"
                    onClick={() => setOtp('2012')}
                    className="text-[11px] font-semibold text-[#9A6B42] underline cursor-pointer"
                  >
                    Autofill 2012
                  </button>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  autoFocus
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="• • • •"
                  className="w-full px-4 py-3 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-center text-lg font-mono tracking-[0.6em] focus:outline-none focus:border-[#9A6B42]"
                />
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="px-4 py-3 rounded-full border border-[#E7E0D8] text-xs font-semibold text-[#1C1917] inline-flex items-center gap-1 hover:bg-[#F3EFEA] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-full bg-[#1C1917] text-[#FAF8F5] text-sm font-semibold hover:bg-[#9A6B42] transition-colors inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verify &amp; Continue</span>
                </button>
              </div>
            </form>
          )}

          <p className="text-[11px] text-center text-[#1C1917]/55 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9A6B42]" />
            <span>Used exclusively for WhatsApp order tracking &amp; tailor fittings</span>
          </p>
        </div>
      </div>
    </div>
  );
};
