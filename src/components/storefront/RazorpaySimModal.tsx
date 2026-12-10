import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { formatINR } from '../../utils/formatters';
import { PaymentMethod } from '../../types';

interface RazorpaySimModalProps {
  open: boolean;
  amount: number;
  customerName: string;
  customerPhone: string;
  onClose: () => void;
  onSuccess: (method: PaymentMethod) => void;
  onFailed: (reason: string) => void;
}

export const RazorpaySimModal: React.FC<RazorpaySimModalProps> = ({
  open,
  amount,
  customerName,
  customerPhone,
  onClose,
  onSuccess,
  onFailed,
}) => {
  const [tab, setTab] = useState<'upi' | 'card'>('upi');
  const [upiId, setUpiId] = useState('');
  const [processing, setProcessing] = useState(false);

  if (!open) return null;

  const handleSimulatePay = (method: PaymentMethod) => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onSuccess(method);
    }, 850);
  };

  const handleSimulateFailure = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onFailed('UPI / Bank authorization declined or cancelled by user (Demo Test).');
    }, 450);
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#1C1917]/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF8F5] rounded-2xl border border-[#E7E0D8] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Razorpay Branded Header */}
        <div className="bg-[#1C1917] text-[#FAF8F5] px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#E6C9A8]">
              Razorpay Trusted Checkout (Demo)
            </p>
            <h3 className="font-editorial text-xl font-semibold">
              Maguva&apos;s Designing Hub
            </h3>
          </div>
          <div className="text-right flex items-center gap-3">
            <div>
              <p className="text-[10px] text-[#FAF8F5]/65">Payable</p>
              <p className="text-base font-semibold text-[#E6C9A8]">{formatINR(amount)}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#FAF8F5]/10 hover:bg-[#FAF8F5]/20 flex items-center justify-center cursor-pointer"
              aria-label="Close payment modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Customer Info Strip */}
        <div className="px-5 py-2.5 bg-[#F3EFEA] border-b border-[#E7E0D8] text-xs text-[#1C1917]/75 flex items-center justify-between">
          <span className="truncate font-medium">{customerName || 'Valued Patron'}</span>
          <span>+91 {customerPhone || '9346746514'}</span>
        </div>

        {/* Payment Method Tabs */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8]">
            <button
              type="button"
              onClick={() => setTab('upi')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                tab === 'upi'
                  ? 'bg-[#FAF8F5] text-[#1C1917] shadow-xs border border-[#E7E0D8]'
                  : 'text-[#1C1917]/65'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-[#9A6B42]" />
              <span>UPI / QR Code</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('card')}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                tab === 'card'
                  ? 'bg-[#FAF8F5] text-[#1C1917] shadow-xs border border-[#E7E0D8]'
                  : 'text-[#1C1917]/65'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5 text-[#9A6B42]" />
              <span>Credit / Debit Card</span>
            </button>
          </div>

          {tab === 'upi' ? (
            <div className="space-y-3.5">
              <div className="p-4 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] flex flex-col items-center justify-center shrink-0 p-2">
                  <QrCode className="w-12 h-12 text-[#1C1917]" strokeWidth={1.5} />
                  <span className="text-[9px] text-[#9A6B42] font-semibold mt-0.5">
                    BHIM UPI
                  </span>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-[#1C1917]">Scan with GPay, PhonePe, Paytm</p>
                  <p className="text-[#1C1917]/65 leading-relaxed">
                    Instant UPI verification for Vijayawada &amp; Pan-India orders.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#1C1917]/75 mb-1">
                  Or enter UPI ID
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                />
              </div>

              <button
                type="button"
                disabled={processing}
                onClick={() => handleSimulatePay('Paid via Razorpay (UPI / Card)')}
                className="w-full py-3.5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-sm font-semibold hover:bg-[#9A6B42] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {processing
                    ? 'Verifying UPI Payment...'
                    : `Simulate Payment Success (${formatINR(amount)})`}
                </span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-[#1C1917]/75 mb-1">
                  Card Number (Demo)
                </label>
                <input
                  type="text"
                  defaultValue="4532 •••• •••• 8842"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#1C1917]/75 mb-1">
                    Expiry
                  </label>
                  <input
                    type="text"
                    defaultValue="09/29"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#1C1917]/75 mb-1">
                    CVV
                  </label>
                  <input
                    type="password"
                    defaultValue="742"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={processing}
                onClick={() => handleSimulatePay('Paid via Razorpay (UPI / Card)')}
                className="w-full py-3.5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-sm font-semibold hover:bg-[#9A6B42] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-2"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {processing
                    ? 'Authorizing Card...'
                    : `Simulate Payment Success (${formatINR(amount)})`}
                </span>
              </button>
            </div>
          )}

          {/* Explicit Failure / Cancellation Test Button */}
          <button
            type="button"
            disabled={processing}
            onClick={handleSimulateFailure}
            className="w-full py-2.5 rounded-full border border-red-300 text-red-800 hover:bg-red-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Simulate Payment Failed / Cancelled</span>
          </button>

          <p className="text-[11px] text-center text-[#1C1917]/55 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9A6B42]" />
            <span>Simulated Razorpay Gateway — Live keys connect in production</span>
          </p>
        </div>
      </div>
    </div>
  );
};
