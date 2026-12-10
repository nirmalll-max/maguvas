import React, { useMemo } from 'react';
import { CheckCircle2, ClipboardList, MessageCircle, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  buildOrderWhatsAppMessage,
  formatINR,
  openWhatsAppChat,
} from '../../utils/formatters';
import { BOUTIQUE_INFO } from '../../data/boutiqueInfo';

export const MyOrdersDrawer: React.FC = () => {
  const { myOrdersOpen, setMyOrdersOpen, currentUser, orders } = useStore();

  const myOrders = useMemo(() => {
    if (!currentUser) return [];
    const cleanPhone = currentUser.phone.replace(/\D/g, '').slice(-10);
    return orders.filter((o) => {
      const oPhone = o.whatsappNumber.replace(/\D/g, '').slice(-10);
      const matchPhone = cleanPhone && oPhone === cleanPhone;
      const matchEmail =
        o.customerEmail &&
        o.customerEmail.toLowerCase() === currentUser.email.toLowerCase();
      return matchPhone || matchEmail;
    });
  }, [orders, currentUser]);

  if (!myOrdersOpen || !currentUser) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/60 backdrop-blur-xs flex justify-end animate-fade-in"
      onClick={() => setMyOrdersOpen(false)}
    >
      <div
        className="w-full max-w-md bg-[#FAF8F5] h-full shadow-2xl border-l border-[#E7E0D8] flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#F3EFEA] border-b border-[#E7E0D8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="w-5 h-5 text-[#9A6B42]" />
            <div>
              <h3 className="font-editorial text-2xl font-semibold text-[#1C1917] leading-none">
                My Orders &amp; Fittings
              </h3>
              <p className="text-[11px] text-[#1C1917]/65 mt-1">
                {currentUser.fullName} • +91 {currentUser.phone}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMyOrdersOpen(false)}
            className="w-9 h-9 rounded-full hover:bg-[#E7E0D8] flex items-center justify-center text-[#1C1917] cursor-pointer"
            aria-label="Close My Orders"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto warm-scrollbar p-5 space-y-4">
          {myOrders.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="font-editorial text-2xl font-semibold text-[#1C1917]">
                No orders yet
              </p>
              <p className="text-xs text-[#1C1917]/65">
                Orders &amp; Video-Call bookings placed with +91 {currentUser.phone} appear here
                instantly.
              </p>
            </div>
          ) : (
            myOrders.map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#1C1917]">
                    {order.id}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] text-[10px] font-semibold text-[#9A6B42]">
                    {order.status}
                  </span>
                </div>

                {order.whatsappConfirmed && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/10 text-emerald-900 text-[10px] font-semibold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Auto-WhatsApp Confirmed</span>
                  </div>
                )}

                <div className="space-y-1 text-xs text-[#1C1917]/85">
                  {order.items.map((item, idx) => (
                    <p key={`${order.id}-my-${idx}`}>
                      <span className="font-semibold">{item.title}</span> ({item.size}) ×{' '}
                      {item.quantity}
                    </p>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E7E0D8] text-xs">
                  <span className="font-semibold text-[#1C1917]">
                    {order.totalAmount > 0 ? formatINR(order.totalAmount) : 'Consultation Booking'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      openWhatsAppChat(
                        BOUTIQUE_INFO.whatsappDigits,
                        buildOrderWhatsAppMessage(order)
                      )
                    }
                    className="inline-flex items-center gap-1 text-[#9A6B42] font-semibold hover:text-[#1C1917] cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Concierge</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
