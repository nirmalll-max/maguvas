import React from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Copy,
  MessageCircle,
  Share2,
} from 'lucide-react';
import { Order } from '../../types';
import {
  buildOrderWhatsAppMessage,
  cleanIndianPhone,
  formatINR,
  openWhatsAppChat,
} from '../../utils/formatters';
import { BOUTIQUE_INFO } from '../../data/boutiqueInfo';

interface OrderConfirmedReceiptProps {
  order: Order;
  onContinue: () => void;
  continueLabel?: string;
}

export const OrderConfirmedReceipt: React.FC<OrderConfirmedReceiptProps> = ({
  order,
  onContinue,
  continueLabel = 'Continue Browsing Collection',
}) => {
  const isVideoBooking = order.bookingType === 'Video-Call Consultation';
  const receiptMessage = buildOrderWhatsAppMessage(order);
  const customerPhone10 = cleanIndianPhone(order.whatsappNumber).replace(/^91/, '');

  const handleSendToBoutique = () => {
    openWhatsAppChat(
      BOUTIQUE_INFO.whatsappDigits,
      order.autoWhatsAppMessage
        ? `Namaste Maguva's Designing Hub! Confirming my Order #${order.id}.\n\n${receiptMessage}`
        : receiptMessage
    );
  };

  const handleSaveCopyToMyWhatsApp = () => {
    const customerCopy = [
      `My Copy — *Maguva's Designing Hub* Receipt`,
      receiptMessage,
      ``,
      `Boutique Helpline: +91 93467 46514`,
    ].join('\n');

    const cleanDigits = order.whatsappNumber.replace(/\D/g, '');
    openWhatsAppChat(cleanDigits.length >= 10 ? cleanDigits : '', customerCopy);
  };

  return (
    <div className="py-3 text-center space-y-4 animate-modal-in">
      <div className="w-14 h-14 mx-auto rounded-full bg-emerald-900/10 text-emerald-800 flex items-center justify-center">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A6B42] font-semibold">
          Thank You, {order.customerName}
        </p>
        <h4 className="font-editorial text-3xl font-semibold text-[#1C1917] mt-0.5">
          {isVideoBooking ? 'Video Call Booked' : 'Order Confirmed'}
        </h4>
        <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1C1917] text-[#E6C9A8] font-mono text-xs font-semibold">
          <span>ID: {order.id}</span>
        </div>
      </div>

      {/* Live Incoming WhatsApp Confirmation Banner (Triggered on Payment Success) */}
      {order.whatsappConfirmed && order.autoWhatsAppMessage && (
        <div className="p-4 rounded-2xl bg-emerald-950/5 border border-emerald-800/25 text-left space-y-2.5 shadow-xs">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-900">
              <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
              <span>WhatsApp Sent from Maguva&apos;s Designing Hub ✅</span>
            </span>
            <span className="text-[10px] font-mono text-emerald-900/75">
              To +91 {customerPhone10}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-white border border-emerald-900/15 text-xs text-[#1C1917] leading-relaxed shadow-2xs">
            {order.autoWhatsAppMessage}
          </div>

          <button
            type="button"
            onClick={handleSendToBoutique}
            className="w-full py-2 px-3 rounded-full bg-emerald-800 text-white hover:bg-emerald-900 text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>View / Reply on WhatsApp</span>
          </button>
        </div>
      )}

      {/* Receipt Summary Box */}
      <div className="p-4 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] text-left text-xs space-y-2.5">
        {order.videoCallSlot && (
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E7E0D8]">
            <span className="inline-flex items-center gap-1.5 text-[#9A6B42] font-semibold">
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Video Call Slot:</span>
            </span>
            <span className="font-semibold text-[#1C1917]">{order.videoCallSlot}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <p className="text-[10px] uppercase tracking-[0.16em] text-[#9A6B42] font-semibold">
            {isVideoBooking ? 'Consultation Topic' : 'Itemized Summary'}
          </p>
          {order.items.map((item, idx) => (
            <div key={`${order.id}-rcpt-${idx}`} className="flex justify-between gap-2">
              <span className="text-[#1C1917]">
                {item.title}{' '}
                <span className="text-[#1C1917]/60">
                  ({item.size} × {item.quantity})
                </span>
              </span>
              {item.price > 0 && (
                <span className="font-semibold text-[#1C1917] shrink-0">
                  {formatINR(item.price * item.quantity)}
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-[#E7E0D8] space-y-1">
          {order.totalAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-[#1C1917]/65">Total Amount:</span>
              <span className="font-semibold text-[#1C1917]">{formatINR(order.totalAmount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#1C1917]/65">Status:</span>
            <span className="font-semibold text-[#9A6B42]">{order.status}</span>
          </div>
          {order.city && (
            <div className="flex justify-between">
              <span className="text-[#1C1917]/65">Location:</span>
              <span className="font-medium text-[#1C1917]">
                {order.city}
                {order.pincode ? ` – ${order.pincode}` : ''}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* WhatsApp Confirmation CTAs */}
      <div className="flex flex-col gap-2 pt-1">
        {!order.whatsappConfirmed && (
          <button
            type="button"
            onClick={handleSendToBoutique}
            className="w-full py-3.5 px-5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold hover:bg-[#9A6B42] transition-colors inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Send Confirmation on WhatsApp</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleSaveCopyToMyWhatsApp}
          className="w-full py-2.5 px-5 rounded-full border border-[#9A6B42] text-[#9A6B42] hover:bg-[#9A6B42] hover:text-[#FAF8F5] text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {order.whatsappNumber.replace(/\D/g, '').length >= 10 ? (
            <Copy className="w-3.5 h-3.5" />
          ) : (
            <Share2 className="w-3.5 h-3.5" />
          )}
          <span>Save Copy to My WhatsApp</span>
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="w-full py-2.5 px-5 rounded-full border border-[#E7E0D8] text-xs font-medium text-[#1C1917]/80 hover:bg-[#F3EFEA] transition-colors cursor-pointer"
        >
          {continueLabel}
        </button>
      </div>
    </div>
  );
};
