import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  History,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  PhoneCall,
  Send,
  ShoppingBag,
  Sparkles,
  Truck,
  Video,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ORDER_STATUSES, Order, OrderStatus } from '../../types';
import { formatINR, openWhatsAppChat } from '../../utils/formatters';
import { BOUTIQUE_INFO } from '../../data/boutiqueInfo';
import { createDelhiveryWaybill } from '../../services/delhiveryApi';

function getStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case 'Order Confirmed':
      return 'bg-emerald-950/10 text-emerald-900 border-emerald-900/25';
    case 'Video Call Confirmed':
      return 'bg-indigo-950/10 text-indigo-900 border-indigo-900/25';
    case 'Outfit Readied / Stitching Complete':
      return 'bg-[#9A6B42]/15 text-[#7F5532] border-[#9A6B42]/40';
    case 'Dispatched / Out for Delivery':
      return 'bg-sky-950/10 text-sky-900 border-sky-900/25';
    case 'Need Details (Call Request)':
      return 'bg-amber-950/10 text-amber-900 border-amber-900/25';
    case 'Order Denied / Unavailable':
      return 'bg-red-950/10 text-red-900 border-red-900/25';
    default:
      return 'bg-[#F3EFEA] text-[#1C1917] border-[#E7E0D8]';
  }
}

export const OrdersTab: React.FC = () => {
  const {
    orders,
    cart,
    cartLastUpdatedAt,
    coupons,
    siteConfig,
    updateOrderStatus,
    updateOrderDetails,
    logOrderWhatsAppUpdate,
    attachShipmentToOrder,
    simulateAbandonedCartAge,
    showToast,
  } = useStore();
  const [subView, setSubView] = useState<'orders' | 'carts'>('orders');
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [shippingOrderId, setShippingOrderId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const activeCartQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeCartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const idleMinutes =
    cart.length > 0 && cartLastUpdatedAt
      ? Math.max(0, Math.floor((nowMs - cartLastUpdatedAt) / 60000))
      : 0;
  const isCartAbandoned = cart.length > 0 && idleMinutes >= 15;

  const summarizeItems = (order: Order): string =>
    order.items.map((i) => `${i.title} (${i.size} × ${i.quantity})`).join(', ');

  const getCustomerTargetDigits = (order: Order): string => {
    const digits = order.whatsappNumber.replace(/\D/g, '');
    if (digits.length >= 10) return order.whatsappNumber;
    showToast('No customer phone on walk-in enquiry — opening boutique WhatsApp');
    return BOUTIQUE_INFO.whatsappDigits;
  };

  const handleCreateCourierShipment = async (order: Order) => {
    if (order.totalAmount > 50000 && !order.ewayBillNumber?.trim()) {
      showToast('E-Way Bill Number is required for orders above ₹50,000 before generating Waybill');
      return;
    }
    setShippingOrderId(order.id);
    try {
      const shipment = await createDelhiveryWaybill(order);
      attachShipmentToOrder(order.id, shipment);
    } finally {
      setShippingOrderId(null);
    }
  };

  const handleSendAbandonedRecovery = () => {
    if (cart.length === 0) return;
    const patronName = cart[0]?.userName || 'Valued Patron';
    const targetPhone = cart[0]?.userPhone || BOUTIQUE_INFO.whatsappDigits;
    const firstImg = cart[0]?.image || '/images/hero-editorial.jpg';
    const recoveryCoupon = coupons.find((c) => c.active)?.code || siteConfig.couponCode || 'MAGUVA15';

    const itemsSummary = cart
      .map((i) => `• ${i.title} (${i.size} × ${i.quantity}) — ${formatINR(i.price * i.quantity)}`)
      .join('\n');

    const msg = [
      `Namaste ${patronName} ✨`,
      `We noticed you left these bespoke pieces in your bag at *Maguva's Designing Hub, Vijayawada*:`,
      ``,
      itemsSummary,
      ``,
      `Preview: ${firstImg}`,
      `Complete your order today using code *${recoveryCoupon}* for an exclusive festive privilege!`,
      `Reply here if you'd like a quick WhatsApp Video Call fitting with our master tailor.`,
    ].join('\n');

    openWhatsAppChat(targetPhone, msg);
  };

  const triggerWhatsAppAction = (
    order: Order,
    actionKey:
      | 'confirm_order'
      | 'confirm_video'
      | 'order_readied'
      | 'order_dispatched'
      | 'need_details'
      | 'order_denied'
  ) => {
    const itemsText = summarizeItems(order);
    const noteOrTracking =
      order.trackingOrNote?.trim() ||
      (order.awbNumber
        ? `${order.courierPartner || 'Courier'} AWB: ${order.awbNumber} (${order.trackingUrl})`
        : 'Tracking details will follow shortly');
    const videoDateTime =
      order.videoCallSlot || order.trackingOrNote?.trim() || 'your scheduled slot';
    const denyReason =
      order.trackingOrNote?.trim() || 'fabric / tailoring slot unavailability';

    let newStatus: OrderStatus = order.status;
    let actionLabel = '';
    let message = '';

    switch (actionKey) {
      case 'confirm_order':
        newStatus = 'Order Confirmed';
        actionLabel = 'Confirm Order';
        message = `Namaste ${order.customerName} ✨ Your order #${order.id} (${itemsText}) at Maguva's Designing Hub, Vijayawada is CONFIRMED! Our master tailors have started working on your piece. Thank you for choosing us!`;
        break;
      case 'confirm_video':
        newStatus = 'Video Call Confirmed';
        actionLabel = 'Confirm Video Call';
        message = `Namaste ${order.customerName} 📹 Your custom measurement & design Video Call with Maguva's Designing Hub is CONFIRMED for ${videoDateTime}. Please keep a measuring tape and reference blouse/outfit handy. Call/WhatsApp +91 93467 46514 if you need to reschedule!`;
        break;
      case 'order_readied':
        newStatus = 'Outfit Readied / Stitching Complete';
        actionLabel = 'Order Readied';
        message = `Namaste ${order.customerName} 🌸 Great news! Your custom outfit for Order #${order.id} (${itemsText}) is READY at Maguva's Designing Hub (5th Cross, Pipul Road, Vijayawada). Reply here to schedule boutique pickup/trial or confirm your delivery address!`;
        break;
      case 'order_dispatched':
        newStatus = 'Dispatched / Out for Delivery';
        actionLabel = 'Order Dispatched';
        message = `Namaste ${order.customerName} 🚚 Your Maguva's Designing Hub order #${order.id} has been DISPATCHED! Tracking ID / Courier details: ${noteOrTracking}. Thank you for shopping with us!`;
        break;
      case 'need_details':
        newStatus = 'Need Details (Call Request)';
        actionLabel = 'Request Call for Details';
        message = `Namaste ${order.customerName} 📞 Regarding your Maguva's Designing Hub order/enquiry #${order.id} (${itemsText}), we need a few quick details on your measurements/design customization. Please call us at +91 93467 46514 or let us know a good time to call you!`;
        break;
      case 'order_denied':
        newStatus = 'Order Denied / Unavailable';
        actionLabel = 'Order Denied / Unavailable';
        message = `Namaste ${order.customerName}, thank you for reaching out to Maguva's Designing Hub regarding #${order.id}. Unfortunately, we are unable to fulfill this specific request/date due to ${denyReason}. Please call/WhatsApp +91 93467 46514 so we can suggest an alternative design!`;
        break;
    }

    logOrderWhatsAppUpdate(order.id, newStatus, actionLabel);
    openWhatsAppChat(getCustomerTargetDigits(order), message);
  };

  return (
    <div className="space-y-6">
      {/* Sub-view Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8]">
        <div>
          <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
            Orders, Shiprocket &amp; Cart Recovery Desk
          </h3>
          <p className="text-xs text-[#1C1917]/65">
            1-click WhatsApp status updates, Shiprocket AWB dispatch, and abandoned cart recovery.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8]">
          <button
            type="button"
            onClick={() => setSubView('orders')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              subView === 'orders'
                ? 'bg-[#1C1917] text-[#FAF8F5]'
                : 'text-[#1C1917]/75 hover:text-[#1C1917]'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Orders &amp; Bookings ({orders.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubView('carts')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              subView === 'carts'
                ? 'bg-[#1C1917] text-[#FAF8F5]'
                : 'text-[#1C1917]/75 hover:text-[#1C1917]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Live Active Carts ({activeCartQty})</span>
            {isCartAbandoned ? (
              <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" />
            ) : (
              activeCartQty > 0 && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              )
            )}
          </button>
        </div>
      </div>

      {subView === 'orders' ? (
        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="p-5 sm:p-6 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] space-y-4 shadow-xs"
            >
              {/* Top Row */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E7E0D8]">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-editorial text-xl font-semibold text-[#1C1917]">
                      {order.id}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                    {order.bookingType === 'Video-Call Consultation' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-950/10 text-indigo-900 text-[11px] font-semibold">
                        <Video className="w-3 h-3" />
                        Video-Call Booking
                      </span>
                    )}
                    {order.referenceCode && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#1C1917] text-[#E6C9A8] font-mono text-[10px] font-semibold">
                        {order.referenceCode}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-[11px] font-medium text-[#9A6B42]">
                      {order.paymentStatus}
                    </span>
                    {order.whatsappConfirmed && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/12 text-emerald-900 border border-emerald-800/25 text-[11px] font-semibold">
                        Auto-WhatsApp Sent ✅
                      </span>
                    )}
                    {order.awbNumber && (
                      <a
                        href={order.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-950/10 text-sky-900 border border-sky-800/25 text-[11px] font-mono font-semibold hover:underline"
                      >
                        <Truck className="w-3 h-3" />
                        <span>
                          {order.courierPartner}: {order.awbNumber}
                        </span>
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#1C1917]/75">
                    <span className="font-semibold text-[#1C1917]">{order.customerName}</span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3 h-3 text-[#9A6B42]" />
                      {order.whatsappNumber === 'To be shared'
                        ? 'WhatsApp Enquiry'
                        : `+91 ${order.whatsappNumber}`}
                    </span>
                    {order.customerEmail && (
                      <span className="text-[#1C1917]/65">{order.customerEmail}</span>
                    )}
                    {order.videoCallSlot && (
                      <span className="inline-flex items-center gap-1 text-[#9A6B42] font-semibold">
                        <CalendarClock className="w-3 h-3" />
                        Slot: {order.videoCallSlot}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#9A6B42]" />
                      {order.address}
                      {order.city ? `, ${order.city}` : ''}
                      {order.state ? `, ${order.state}` : ''}
                      {order.pincode ? ` – ${order.pincode}` : ''}
                    </span>
                  </div>
                </div>

                {/* Status Pipeline Selector + Shiprocket AWB Trigger */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={shippingOrderId === order.id}
                    onClick={() => handleCreateCourierShipment(order)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sky-900 text-white hover:bg-sky-800 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-3 h-3" />
                    <span>
                      {shippingOrderId === order.id
                        ? 'Generating Waybill...'
                        : order.awbNumber
                        ? 'Regenerate Delhivery Waybill'
                        : 'Create Delhivery Waybill'}
                    </span>
                  </button>

                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8]">
                    <PackageCheck className="w-3.5 h-3.5 text-[#9A6B42]" />
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                      className="bg-transparent text-xs font-semibold text-[#1C1917] focus:outline-none cursor-pointer"
                      aria-label={`Status for order ${order.id}`}
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Items + Order Total */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1 text-xs">
                  {order.items.map((item, idx) => (
                    <div key={`${order.id}-item-${idx}`} className="text-[#1C1917]/85">
                      <span className="font-semibold text-[#1C1917]">{item.title}</span>{' '}
                      <span className="text-[#9A6B42]">• {item.size}</span>{' '}
                      <span className="text-[#1C1917]/60">
                        × {item.quantity}
                        {item.price > 0 ? ` (${formatINR(item.price)})` : ''}
                      </span>
                      {item.customNotes && (
                        <p className="text-[11px] text-[#1C1917]/65 italic">
                          Note: {item.customNotes}
                        </p>
                      )}
                    </div>
                  ))}
                  {order.codBalanceDue && order.codBalanceDue > 0 && (
                    <p className="text-[11px] font-semibold text-[#9A6B42]">
                      COD Balance Due on Delivery: {formatINR(order.codBalanceDue)}
                    </p>
                  )}
                </div>
                {order.totalAmount > 0 && (
                  <div className="text-right shrink-0">
                    <p className="text-[11px] text-[#1C1917]/60">Order Total</p>
                    <p className="text-lg font-semibold text-[#1C1917]">
                      {formatINR(order.totalAmount)}
                    </p>
                  </div>
                )}
              </div>

              {/* Inline Tracking ID / Custom Note / E-Way Bill Input */}
              <div className="p-3.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-3">
                {order.totalAmount > 50000 && (
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <label className="text-[11px] font-semibold text-amber-950 shrink-0">
                      GST E-Way Bill Number (&gt; ₹50,000 Required):
                    </label>
                    <input
                      type="text"
                      value={order.ewayBillNumber || ''}
                      onChange={(e) =>
                        updateOrderDetails(order.id, { ewayBillNumber: e.target.value })
                      }
                      placeholder="e.g., EWB-371009482112"
                      className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-mono text-[#1C1917] focus:outline-none focus:border-[#9A6B42]"
                    />
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <label className="text-[11px] uppercase tracking-wider font-semibold text-[#9A6B42] shrink-0">
                    Tracking / Note / Reason:
                  </label>
                  <input
                    type="text"
                    value={order.trackingOrNote || ''}
                    onChange={(e) =>
                      updateOrderDetails(order.id, { trackingOrNote: e.target.value })
                    }
                    placeholder="Enter Tracking ID (or click Create Courier Shipment), Video Slot, or Reason..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] text-xs text-[#1C1917] focus:outline-none focus:border-[#9A6B42]"
                  />
                </div>

                {/* 6 One-Click WhatsApp Action Triggers */}
                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#1C1917]/60 font-semibold">
                    1-Click WhatsApp Follow-Up (Updates Status &amp; Opens Customer Chat)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => triggerWhatsAppAction(order, 'confirm_order')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-900 text-white hover:bg-emerald-800 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Confirm Order</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerWhatsAppAction(order, 'confirm_video')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-900 text-white hover:bg-indigo-800 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Confirm Video Call</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerWhatsAppAction(order, 'order_readied')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#9A6B42] text-white hover:bg-[#7F5532] text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Order Readied</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerWhatsAppAction(order, 'order_dispatched')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1C1917] text-[#FAF8F5] hover:bg-[#9A6B42] text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Order Dispatched</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerWhatsAppAction(order, 'need_details')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF8F5] text-[#1C1917] border border-[#9A6B42] hover:bg-[#9A6B42] hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Request Call for Details</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => triggerWhatsAppAction(order, 'order_denied')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF8F5] text-red-800 border border-red-300 hover:bg-red-700 hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Order Denied / Unavailable</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Follow-Up History Timeline Badges */}
              {order.whatsappLog && order.whatsappLog.length > 0 && (
                <div className="pt-1 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#9A6B42] font-semibold">
                    <History className="w-3 h-3" />
                    <span>WhatsApp &amp; Shipment Timeline ({order.whatsappLog.length})</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {order.whatsappLog.map((log) => (
                      <span
                        key={log.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-[11px] text-[#1C1917]/80"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-700" />
                        <span className="font-medium">{log.label}</span>
                        <span className="text-[#1C1917]/50">• {log.timestamp}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        /* Live Active & Abandoned Carts Recovery Desk */
        <div className="space-y-4">
          {cart.length === 0 ? (
            <div className="py-14 text-center rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-2">
              <ShoppingBag className="w-8 h-8 text-[#9A6B42] mx-auto" />
              <p className="font-editorial text-2xl font-semibold text-[#1C1917]">
                No items in live customer bags right now
              </p>
              <p className="text-xs text-[#1C1917]/65 max-w-md mx-auto">
                Add any product to the Shopping Bag on the main storefront tab (<code>/</code>) and
                it will appear here immediately without refreshing.
              </p>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#E7E0D8]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                        isCartAbandoned ? 'bg-amber-600' : 'bg-emerald-600'
                      }`}
                    />
                    <h4 className="font-editorial text-xl font-semibold text-[#1C1917]">
                      Active Storefront Shopping Bag ({activeCartQty} item
                      {activeCartQty === 1 ? '' : 's'})
                    </h4>

                    {isCartAbandoned ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950/12 text-amber-900 border border-amber-800/30 text-[11px] font-semibold">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Abandoned ({idleMinutes}m Idle)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/10 text-emerald-900 text-[11px] font-medium">
                        <Clock className="w-3 h-3" />
                        <span>Active ({idleMinutes}m idle)</span>
                      </span>
                    )}
                  </div>

                  {(cart[0]?.userName || cart[0]?.userPhone || cart[0]?.userEmail) && (
                    <p className="text-xs text-[#1C1917]/75">
                      Patron:{' '}
                      <strong className="text-[#1C1917]">{cart[0].userName || 'Guest'}</strong>
                      {cart[0].userPhone && ` • +91 ${cart[0].userPhone}`}
                      {cart[0].userEmail && ` • ${cart[0].userEmail}`}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {!isCartAbandoned && (
                    <button
                      type="button"
                      onClick={simulateAbandonedCartAge}
                      className="px-3 py-1.5 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] hover:border-[#9A6B42] text-[11px] font-medium text-[#1C1917] cursor-pointer"
                    >
                      Simulate &gt;15m Idle
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSendAbandonedRecovery}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C1917] text-[#FAF8F5] hover:bg-[#9A6B42] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Send Cart Recovery WhatsApp</span>
                  </button>

                  <div className="text-right pl-2">
                    <p className="text-[11px] text-[#1C1917]/60">Live Bag Subtotal</p>
                    <p className="text-lg font-semibold text-[#9A6B42]">
                      {formatINR(activeCartTotal)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3.5 p-3 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8]"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-14 h-18 object-cover rounded-lg shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="font-editorial text-base font-semibold text-[#1C1917] truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-[#9A6B42] font-medium">
                        Size: {item.size} • Qty: {item.quantity}
                      </p>
                      {(item.userName || item.userPhone) && (
                        <p className="text-[10px] text-[#1C1917]/70 truncate">
                          Added by: {item.userName}{' '}
                          {item.userPhone ? `(+91 ${item.userPhone})` : ''}
                        </p>
                      )}
                      {item.customNotes && (
                        <p className="text-[11px] text-[#1C1917]/65 italic truncate">
                          &ldquo;{item.customNotes}&rdquo;
                        </p>
                      )}
                      <p className="text-xs font-semibold text-[#1C1917]">
                        {formatINR(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
