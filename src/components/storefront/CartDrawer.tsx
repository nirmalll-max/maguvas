import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CreditCard,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  Video,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  buildOrderWhatsAppMessage,
  formatINR,
  normalizeIndianPhone,
  openWhatsAppChat,
} from '../../utils/formatters';
import { BOUTIQUE_INFO } from '../../data/boutiqueInfo';
import { CouponItem, Order } from '../../types';
import { RazorpaySimModal } from './RazorpaySimModal';
import { launchRazorpayCheckout } from '../../utils/razorpay';
import { sendAutomatedWhatsAppConfirmation } from '../../services/whatsappAutomation';
import {
  checkDelhiveryServiceability,
  DelhiveryServiceabilityResult,
} from '../../services/delhiveryApi';
import { OrderConfirmedReceipt } from './OrderConfirmedReceipt';
import { SmartImage } from '../common/SmartImage';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

const TIME_SLOTS = ['10:30 AM', '12:00 PM', '3:00 PM', '5:00 PM', '6:30 PM'];

export const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose }) => {
  const {
    cart,
    currentUser,
    coupons,
    codSettings,
    updateCartQty,
    removeFromCart,
    verifyCartStockBeforeCheckout,
    placeOrder,
    markOrderAutoWhatsAppConfirmed,
    showToast,
  } = useStore();

  const [checkoutMode, setCheckoutMode] = useState<'Product Order' | 'Video-Call Consultation'>(
    'Product Order'
  );
  const [customerName, setCustomerName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [pincodeCheck, setPincodeCheck] = useState<DelhiveryServiceabilityResult | null>(null);

  const [videoCallMeasurement, setVideoCallMeasurement] = useState(false);
  const [slotDate, setSlotDate] = useState('');
  const [slotTime, setSlotTime] = useState(TIME_SLOTS[1]);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponItem | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [paymentFailedMsg, setPaymentFailedMsg] = useState<string | null>(null);
  const [razorpaySimOpen, setRazorpaySimOpen] = useState(false);
  const [pendingPayKind, setPendingPayKind] = useState<'full' | 'partial_cod'>('full');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    setCustomerName((prev) => prev || currentUser.fullName);
    setWhatsappNumber((prev) => prev || currentUser.phone);
    setCustomerEmail((prev) => prev || currentUser.email);
  }, [currentUser, open]);

  useEffect(() => {
    const clean = pincode.replace(/\D/g, '');
    if (clean.length !== 6) {
      setPincodeCheck(null);
      return;
    }
    let active = true;
    checkDelhiveryServiceability(clean).then((res) => {
      if (!active) return;
      setPincodeCheck(res);
      if (res.serviceable) {
        if (res.city) setCity(res.city);
        if (res.state) setStateName(res.state);
      }
    });
    return () => {
      active = false;
    };
  }, [pincode]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const activeCoupons = useMemo(() => coupons.filter((c) => c.active), [coupons]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || !appliedCoupon.active || subtotal < appliedCoupon.minCartValue) {
      return 0;
    }
    if (appliedCoupon.discountType === 'percent') {
      return Math.round((subtotal * appliedCoupon.value) / 100);
    }
    return Math.min(subtotal, appliedCoupon.value);
  }, [appliedCoupon, subtotal]);

  const finalTotal = Math.max(0, subtotal - discountAmount);
  const codTotalWithFee = finalTotal + (codSettings.codHandlingFee || 0);
  const partialToken = Math.min(
    codTotalWithFee,
    Math.max(100, codSettings.partialTokenAmount || 250)
  );
  const partialBalanceDue = Math.max(0, codTotalWithFee - partialToken);

  if (!open) return null;

  const isVideoMode = checkoutMode === 'Video-Call Consultation';
  const isNszBlocked = !isVideoMode && Boolean(pincodeCheck?.isNsz);
  const isPincodePrepaidOnly = Boolean(pincodeCheck?.serviceable && pincodeCheck.prepaidOnly);

  const formattedSlot =
    (isVideoMode || videoCallMeasurement) && slotDate
      ? `${slotDate} • ${slotTime}`
      : isVideoMode || videoCallMeasurement
      ? `Next Available • ${slotTime}`
      : undefined;

  const handleApplyCoupon = (overrideCode?: string) => {
    const code = (overrideCode ?? couponInput).trim().toUpperCase();
    if (!code) return;
    const match = coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!match) {
      showToast('Invalid or inactive coupon code');
      return;
    }
    if (subtotal < match.minCartValue) {
      showToast(`Minimum cart value of ${formatINR(match.minCartValue)} required for ${match.code}`);
      return;
    }
    setCouponInput(match.code);
    setAppliedCoupon(match);
    showToast(
      `Coupon ${match.code} applied — ${
        match.discountType === 'percent' ? `${match.value}% OFF` : `${formatINR(match.value)} OFF`
      }!`
    );
  };

  const validateForm = (): { ok: boolean; cleanPhone10: string } => {
    const phoneNorm = normalizeIndianPhone(whatsappNumber);
    if (!customerName.trim()) {
      setFormError('Please enter your Full Name.');
      return { ok: false, cleanPhone10: '' };
    }
    if (!phoneNorm.valid) {
      setFormError('Please enter a valid 10-digit Indian mobile number starting with 6–9.');
      return { ok: false, cleanPhone10: '' };
    }
    if (!isVideoMode) {
      if (!address.trim() || !city.trim() || pincode.replace(/\D/g, '').length !== 6) {
        setFormError('Please enter your complete delivery address, city, and 6-digit pincode.');
        return { ok: false, cleanPhone10: '' };
      }
      if (pincodeCheck?.isNsz) {
        setFormError(
          'Standard courier unavailable for this pincode — use "Arrange Delivery on WhatsApp" below.'
        );
        return { ok: false, cleanPhone10: '' };
      }
      const stockCheck = verifyCartStockBeforeCheckout();
      if (!stockCheck.ok) {
        setFormError(stockCheck.error || 'One or more items in your bag are out of stock.');
        return { ok: false, cleanPhone10: '' };
      }
    }
    setFormError(null);
    return { ok: true, cleanPhone10: phoneNorm.clean10 };
  };

  const finalizeRazorpayOrder = async (
    razorpayPaymentId?: string,
    payKind: 'full' | 'partial_cod' = 'full'
  ) => {
    const phoneNorm = normalizeIndianPhone(whatsappNumber);
    const clean10 = phoneNorm.valid ? phoneNorm.clean10 : whatsappNumber.trim();
    const isPartial = payKind === 'partial_cod';

    const order = placeOrder(
      {
        customerName: customerName.trim(),
        whatsappNumber: clean10,
        customerEmail: customerEmail.trim() || currentUser?.email,
        address: address.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.replace(/\D/g, ''),
        videoCallMeasurement: videoCallMeasurement || isVideoMode,
        bookingType: 'Product Order',
        videoCallSlot: formattedSlot,
      },
      isPartial ? 'Partial COD (Token Paid via Razorpay)' : 'Paid via Razorpay (UPI / Card)',
      {
        razorpayPaymentId: razorpayPaymentId || `pay_demo_${Date.now()}`,
        discountApplied: discountAmount,
        couponUsed: appliedCoupon?.code,
        codFee: isPartial ? codSettings.codHandlingFee : 0,
        codBalanceDue: isPartial ? partialBalanceDue : 0,
      }
    );

    const autoResult = await sendAutomatedWhatsAppConfirmation(order);
    const enrichedOrder = markOrderAutoWhatsAppConfirmed(
      order.id,
      order.whatsappNumber,
      autoResult.message
    );

    setPaymentFailedMsg(null);
    setRazorpaySimOpen(false);
    setConfirmedOrder(
      enrichedOrder || {
        ...order,
        whatsappConfirmed: true,
        autoWhatsAppMessage: autoResult.message,
      }
    );
  };

  const handlePayNow = async (payKind: 'full' | 'partial_cod') => {
    const check = validateForm();
    if (!check.ok) return;
    setPaymentFailedMsg(null);
    setPendingPayKind(payKind);
    const amountToCharge = payKind === 'partial_cod' ? partialToken : finalTotal;

    await launchRazorpayCheckout({
      amountInr: amountToCharge,
      customerName: customerName.trim(),
      customerPhone: check.cleanPhone10,
      description:
        payKind === 'partial_cod'
          ? `Maguva's Partial COD Token (${formatINR(partialToken)})`
          : `Maguva's Designing Hub (${cart.length} item${cart.length > 1 ? 's' : ''})`,
      onSuccess: ({ razorpayPaymentId }) => {
        finalizeRazorpayOrder(razorpayPaymentId, payKind);
      },
      onDismiss: () => {
        setPaymentFailedMsg(
          'Payment window was closed before completion. No amount was deducted and your bag is preserved.'
        );
      },
      onFallbackDemo: () => {
        setRazorpaySimOpen(true);
      },
    });
  };

  const handleWhatsAppOrCodBooking = (isFullCod = false) => {
    const check = validateForm();
    if (!check.ok) return;

    const order = placeOrder(
      {
        customerName: customerName.trim(),
        whatsappNumber: check.cleanPhone10,
        customerEmail: customerEmail.trim() || currentUser?.email,
        address: isVideoMode ? 'Video-Call Measurement Consultation' : address.trim(),
        city: city.trim() || 'Vijayawada / Video Call',
        state: stateName.trim(),
        pincode: pincode.replace(/\D/g, ''),
        videoCallMeasurement: isVideoMode || videoCallMeasurement,
        bookingType: checkoutMode,
        videoCallSlot: formattedSlot,
      },
      isVideoMode
        ? 'Video-Call Consultation (Free)'
        : isFullCod
        ? 'Cash on Delivery (COD)'
        : 'Pay on Confirmation (WhatsApp)',
      {
        discountApplied: discountAmount,
        couponUsed: appliedCoupon?.code,
        codFee: isFullCod ? codSettings.codHandlingFee : 0,
        codBalanceDue: isFullCod ? codTotalWithFee : 0,
      }
    );

    const waText = buildOrderWhatsAppMessage(order);
    openWhatsAppChat(BOUTIQUE_INFO.whatsappDigits, waText);
    setConfirmedOrder(order);
  };

  const handleArrangeNszDeliveryOnWhatsApp = () => {
    const itemLines = cart
      .map((i, idx) => `${idx + 1}. ${i.title} (${i.size} × ${i.quantity}) — ${formatINR(i.price)}`)
      .join('\n');
    const msg = [
      `Namaste Maguva's Designing Hub! 📦`,
      `I would like to arrange *Speed Post / Custom Courier* for a remote/NSZ pincode.`,
      ``,
      `• *Pincode:* ${pincode}`,
      `• *Customer:* ${customerName || currentUser?.fullName || 'Patron'}`,
      `• *Phone:* ${whatsappNumber || currentUser?.phone || 'Not shared'}`,
      `• *Address:* ${address || 'To be shared'}`,
      ``,
      `*Items:*`,
      itemLines,
      ``,
      `Total Bag Value: *${formatINR(finalTotal)}*`,
    ].join('\n');

    openWhatsAppChat(BOUTIQUE_INFO.whatsappDigits, msg);
  };

  const resetAndClose = () => {
    setConfirmedOrder(null);
    setPaymentFailedMsg(null);
    onClose();
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-[#1C1917]/60 backdrop-blur-xs flex justify-end animate-fade-in"
        onClick={resetAndClose}
      >
        <div
          className="w-full max-w-lg bg-[#FAF8F5] h-full shadow-2xl border-l border-[#E7E0D8] flex flex-col animate-slide-in-right"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Drawer Header */}
          <div className="px-6 py-4 bg-[#F3EFEA] border-b border-[#E7E0D8] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#9A6B42]" />
              <div>
                <h3 className="font-editorial text-2xl font-semibold text-[#1C1917] leading-none">
                  Your Boutique Bag
                </h3>
                <p className="text-[11px] text-[#1C1917]/65 mt-1">
                  {cart.reduce((s, i) => s + i.quantity, 0)} selected piece(s)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="w-9 h-9 rounded-full hover:bg-[#E7E0D8] flex items-center justify-center text-[#1C1917] cursor-pointer"
              aria-label="Close Cart"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto warm-scrollbar p-6 space-y-6">
            {confirmedOrder ? (
              <OrderConfirmedReceipt order={confirmedOrder} onContinue={resetAndClose} />
            ) : cart.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#F3EFEA] border border-[#E7E0D8] flex items-center justify-center text-[#9A6B42]">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <h4 className="font-editorial text-2xl font-semibold text-[#1C1917]">
                  Your bag is currently empty
                </h4>
                <p className="text-xs text-[#1C1917]/65 max-w-xs mx-auto">
                  Explore our curated collections, specialty sarees, and Maggam work blouses.
                </p>
              </div>
            ) : (
              <>
                {/* Payment Failed / Cancelled Recovery Banner */}
                {paymentFailedMsg && (
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200 space-y-2.5 animate-fade-in">
                    <div className="flex items-start gap-2 text-xs text-red-900">
                      <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Payment Failed / Cancelled</p>
                        <p className="text-red-800/85 mt-0.5">{paymentFailedMsg}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handlePayNow(pendingPayKind)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-[11px] font-semibold cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Retry Payment</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleWhatsAppOrCodBooking(false)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#9A6B42] text-[#9A6B42] text-[11px] font-semibold cursor-pointer"
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>Complete via WhatsApp</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Cart Items List */}
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-3.5 p-3 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8]"
                    >
                      <SmartImage
                        src={item.image}
                        alt={item.title}
                        className="w-16 h-22 object-cover rounded-lg shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-editorial text-base font-semibold text-[#1C1917] leading-snug line-clamp-2">
                              {item.title}
                            </h4>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              className="text-[#1C1917]/40 hover:text-red-700 transition-colors p-0.5 cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-[11px] text-[#9A6B42] font-medium mt-0.5">
                            Size: {item.size}
                          </p>
                          {item.customNotes && (
                            <p className="text-[11px] text-[#1C1917]/65 italic mt-0.5 line-clamp-1">
                              &ldquo;{item.customNotes}&rdquo;
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <div className="inline-flex items-center rounded-full bg-[#FAF8F5] border border-[#E7E0D8]">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, -1)}
                              className="p-1.5 text-[#1C1917] hover:text-[#9A6B42] cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.id, 1)}
                              className="p-1.5 text-[#1C1917] hover:text-[#9A6B42] cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-[#1C1917]">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Multi-Coupon Box */}
                {activeCoupons.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#1C1917]">
                        <Tag className="w-3.5 h-3.5 text-[#9A6B42]" />
                        <span>Available Boutique Coupons</span>
                      </span>
                      {appliedCoupon && (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCoupon(null);
                            setCouponInput('');
                          }}
                          className="text-[11px] text-red-700 underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {activeCoupons.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleApplyCoupon(c.code)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-colors cursor-pointer ${
                            appliedCoupon?.id === c.id
                              ? 'bg-[#1C1917] text-[#FAF8F5] border-[#1C1917]'
                              : 'bg-[#FAF8F5] text-[#9A6B42] border-[#9A6B42]/45 hover:border-[#9A6B42]'
                          }`}
                        >
                          {c.code} (
                          {c.discountType === 'percent'
                            ? `${c.value}% OFF`
                            : `${formatINR(c.value)} OFF`}
                          )
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter coupon code"
                        className="flex-1 px-3 py-2 rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] text-xs uppercase focus:outline-none focus:border-[#9A6B42]"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon()}
                        className="px-4 py-2 rounded-lg bg-[#1C1917] text-[#FAF8F5] text-xs font-semibold hover:bg-[#9A6B42] transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                )}

                {/* Checkout Mode Switcher */}
                <div className="pt-4 border-t border-[#E7E0D8] space-y-3.5">
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8]">
                    <button
                      type="button"
                      onClick={() => setCheckoutMode('Product Order')}
                      className={`py-2 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        checkoutMode === 'Product Order'
                          ? 'bg-[#1C1917] text-[#FAF8F5]'
                          : 'text-[#1C1917]/75'
                      }`}
                    >
                      Product Order
                    </button>
                    <button
                      type="button"
                      onClick={() => setCheckoutMode('Video-Call Consultation')}
                      className={`py-2 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer inline-flex items-center justify-center gap-1 ${
                        checkoutMode === 'Video-Call Consultation'
                          ? 'bg-[#1C1917] text-[#FAF8F5]'
                          : 'text-[#1C1917]/75'
                      }`}
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Video-Call Fit</span>
                    </button>
                  </div>

                  {formError && (
                    <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Customer Name *"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-xs sm:text-sm focus:outline-none focus:border-[#9A6B42]"
                    />
                    <input
                      type="tel"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="10-digit Mobile (+91) *"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-xs sm:text-sm focus:outline-none focus:border-[#9A6B42]"
                    />
                  </div>

                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Gmail Address"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-xs sm:text-sm focus:outline-none focus:border-[#9A6B42]"
                  />

                  {!isVideoMode && (
                    <>
                      <div className="grid grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          maxLength={6}
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          placeholder="6-Digit Pincode *"
                          className="col-span-1 px-3 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-xs sm:text-sm font-mono focus:outline-none focus:border-[#9A6B42]"
                        />
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="City *"
                          className="col-span-1 px-3 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-xs sm:text-sm focus:outline-none focus:border-[#9A6B42]"
                        />
                        <input
                          type="text"
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          placeholder="State"
                          className="col-span-1 px-3 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-xs sm:text-sm focus:outline-none focus:border-[#9A6B42]"
                        />
                      </div>

                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House / Flat No., Street, Landmark *"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-xs sm:text-sm focus:outline-none focus:border-[#9A6B42]"
                      />

                      {/* Delhivery All-India Pincode Intelligence Status */}
                      {pincodeCheck && (
                        <>
                          {pincodeCheck.isNsz ? (
                            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5 text-xs text-amber-950">
                              <div className="flex items-start gap-2">
                                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                                <p className="font-medium leading-relaxed">
                                  {pincodeCheck.message}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={handleArrangeNszDeliveryOnWhatsApp}
                                className="w-full py-2 px-3 rounded-full bg-[#1C1917] text-[#FAF8F5] hover:bg-[#9A6B42] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Arrange Delivery on WhatsApp</span>
                              </button>
                            </div>
                          ) : pincodeCheck.serviceable ? (
                            <div
                              className={`px-3.5 py-2.5 rounded-xl border text-[11px] flex items-center gap-2 ${
                                pincodeCheck.prepaidOnly
                                  ? 'bg-amber-950/6 border-amber-800/25 text-amber-950'
                                  : 'bg-emerald-950/6 border-emerald-800/20 text-emerald-900'
                              }`}
                            >
                              <Truck className="w-3.5 h-3.5 shrink-0" />
                              <span>{pincodeCheck.message}</span>
                            </div>
                          ) : null}
                        </>
                      )}

                      <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F3EFEA] border border-[#9A6B42]/35 cursor-pointer">
                        <div className="flex items-center gap-2.5">
                          <Video className="w-4 h-4 text-[#9A6B42] shrink-0" />
                          <div>
                            <p className="text-xs font-semibold text-[#1C1917]">
                              Request Video Call for Custom Measurements
                            </p>
                            <p className="text-[11px] text-[#1C1917]/65">
                              Our master tailor guides you live over WhatsApp Video
                            </p>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={videoCallMeasurement}
                          onChange={(e) => setVideoCallMeasurement(e.target.checked)}
                          className="w-4 h-4 accent-[#9A6B42] cursor-pointer"
                        />
                      </label>
                    </>
                  )}

                  {/* Video-Call Date & Time Slot Selector */}
                  {(isVideoMode || videoCallMeasurement) && (
                    <div className="p-3.5 rounded-xl bg-[#F3EFEA] border border-[#9A6B42]/40 space-y-2.5 animate-fade-in">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917]">
                        <CalendarClock className="w-3.5 h-3.5 text-[#9A6B42]" />
                        <span>Preferred Video Call Date &amp; Slot</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="date"
                          value={slotDate}
                          onChange={(e) => setSlotDate(e.target.value)}
                          className="px-3 py-2 rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
                        />
                        <select
                          value={slotTime}
                          onChange={(e) => setSlotTime(e.target.value)}
                          className="px-3 py-2 rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
                        >
                          {TIME_SLOTS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Checkout Footer */}
          {!confirmedOrder && cart.length > 0 && (
            <div className="p-5 bg-[#F3EFEA] border-t border-[#E7E0D8] space-y-2.5">
              <div className="space-y-1 text-xs">
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#9A6B42] font-semibold">
                    <span>Coupon Discount ({appliedCoupon?.code})</span>
                    <span>-{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#1C1917]/70">
                    {isVideoMode ? 'Estimated Bag Value' : 'Total Payable (Insured Shipping Free)'}
                  </span>
                  <span className="text-lg font-semibold text-[#1C1917]">
                    {formatINR(finalTotal)}
                  </span>
                </div>
              </div>

              {isVideoMode ? (
                <button
                  type="button"
                  onClick={() => handleWhatsAppOrCodBooking(false)}
                  className="w-full py-3.5 px-5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold tracking-wide hover:bg-[#9A6B42] transition-colors flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <Video className="w-4 h-4" />
                  <span>Confirm Video-Call Slot &amp; Send on WhatsApp</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={isNszBlocked}
                    onClick={() => handlePayNow('full')}
                    className={`w-full py-3.5 px-5 rounded-full text-xs sm:text-sm font-semibold tracking-wide flex items-center justify-center gap-2 shadow-md transition-colors ${
                      isNszBlocked
                        ? 'bg-[#E7E0D8] text-[#1C1917]/40 cursor-not-allowed'
                        : 'bg-[#1C1917] text-[#FAF8F5] hover:bg-[#9A6B42] cursor-pointer'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Pay Full Online — {formatINR(finalTotal)} (UPI / Cards)</span>
                  </button>

                  {!isNszBlocked && !isPincodePrepaidOnly && codSettings.mode === 'partial_cod' && (
                    <button
                      type="button"
                      onClick={() => handlePayNow('partial_cod')}
                      className="w-full py-2.5 px-5 rounded-full bg-[#FAF8F5] text-[#1C1917] border border-[#9A6B42] hover:bg-[#9A6B42] hover:text-[#FAF8F5] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Partial COD: Pay {formatINR(partialToken)} Token Now +{' '}
                      {formatINR(partialBalanceDue)} on Delivery
                    </button>
                  )}

                  {!isNszBlocked && !isPincodePrepaidOnly && codSettings.mode === 'full_cod' && (
                    <button
                      type="button"
                      onClick={() => handleWhatsAppOrCodBooking(true)}
                      className="w-full py-2.5 px-5 rounded-full bg-[#FAF8F5] text-[#1C1917] border border-[#9A6B42] hover:bg-[#9A6B42] hover:text-[#FAF8F5] text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>
                        Cash on Delivery ({formatINR(codTotalWithFee)})
                      </span>
                    </button>
                  )}

                  {isPincodePrepaidOnly && (
                    <p className="text-[11px] text-center text-amber-900 font-medium">
                      Only Prepaid UPI/Card delivery is supported by Delhivery for this pincode.
                    </p>
                  )}

                  {!isNszBlocked && (
                    <button
                      type="button"
                      onClick={() => handleWhatsAppOrCodBooking(false)}
                      className="w-full py-1.5 text-[11px] font-semibold text-[#9A6B42] hover:text-[#1C1917] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Or Confirm Order Directly via WhatsApp</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <RazorpaySimModal
        open={razorpaySimOpen}
        amount={pendingPayKind === 'partial_cod' ? partialToken : finalTotal}
        customerName={customerName}
        customerPhone={normalizeIndianPhone(whatsappNumber).clean10 || whatsappNumber}
        onClose={() => setRazorpaySimOpen(false)}
        onSuccess={() => finalizeRazorpayOrder(`pay_sim_${Date.now()}`, pendingPayKind)}
        onFailed={(reason) => {
          setRazorpaySimOpen(false);
          setPaymentFailedMsg(reason);
          showToast('Payment failed/cancelled — inventory untouched');
        }}
      />
    </>
  );
};
