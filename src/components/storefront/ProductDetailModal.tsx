import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  MessageCircle,
  Ruler,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { Product, SizeOption } from '../../types';
import {
  buildImageStyle,
  buildOrderWhatsAppMessage,
  formatINR,
  openWhatsAppChat,
} from '../../utils/formatters';
import { getProductSizeStock, useStore } from '../../context/StoreContext';
import { BOUTIQUE_INFO } from '../../data/boutiqueInfo';
import { SizeChartModal } from './SizeChartModal';
import { useCountdown } from '../../hooks/useCountdown';
import { SmartImage } from '../common/SmartImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
}) => {
  const {
    currentUser,
    triggerProtectedAction,
    recordEnquiryOrder,
    addWaitlistRequest,
    siteConfig,
    showToast,
  } = useStore();
  const countdown = useCountdown(siteConfig.promoEndsAt);

  const [activePhoto, setActivePhoto] = useState<'primary' | 'hover'>('primary');
  const [selectedSize, setSelectedSize] = useState<SizeOption>('M');
  const [customNotes, setCustomNotes] = useState('');
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);
  const [craftOpen, setCraftOpen] = useState(true);
  const [notifyContact, setNotifyContact] = useState('');
  const [notifySent, setNotifySent] = useState(false);

  useEffect(() => {
    if (!product) return;
    setActivePhoto('primary');
    const firstInStockSize =
      product.sizes.find((sz) => getProductSizeStock(product, sz) > 0) ||
      product.sizes[0] ||
      'M';
    setSelectedSize(firstInStockSize);
    setCustomNotes('');
    setCopiedCoupon(false);
    setCraftOpen(true);
    setNotifyContact(currentUser?.phone || currentUser?.email || '');
    setNotifySent(false);
  }, [product, currentUser]);

  if (!product) return null;

  const isCustomSize = selectedSize === 'Custom Stitching (Send Measurements)';
  const selectedSizeStock = getProductSizeStock(product, selectedSize);
  const isSelectedSizeAvailable = product.inStock && selectedSizeStock > 0;
  const currentImg = activePhoto === 'primary' ? product.primaryImage : product.hoverImage;
  const currentTransform =
    activePhoto === 'primary' ? product.primaryTransform : product.hoverTransform;

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  const handleCopyCoupon = async () => {
    if (!siteConfig.couponCode) return;
    try {
      await navigator.clipboard.writeText(siteConfig.couponCode);
      setCopiedCoupon(true);
      showToast(`Coupon ${siteConfig.couponCode} copied!`);
      setTimeout(() => setCopiedCoupon(false), 2200);
    } catch {
      showToast(`Use coupon ${siteConfig.couponCode} in your Bag`);
    }
  };

  const handleAddToBag = () => {
    if (!isSelectedSizeAvailable) return;
    triggerProtectedAction(
      {
        type: 'add_to_bag',
        product,
        size: selectedSize,
        quantity: 1,
        customNotes: isCustomSize ? customNotes : undefined,
      },
      onClose
    );
  };

  const handleBuyNow = () => {
    if (!isSelectedSizeAvailable) return;
    triggerProtectedAction(
      {
        type: 'buy_now',
        product,
        size: selectedSize,
        quantity: 1,
        customNotes: isCustomSize ? customNotes : undefined,
      },
      onClose
    );
  };

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const contact = notifyContact.trim() || currentUser?.phone || currentUser?.email;
    if (!contact) {
      showToast('Enter your WhatsApp number or email to get notified');
      return;
    }
    addWaitlistRequest(product, selectedSize, contact);
    setNotifySent(true);
  };

  const handleDirectWhatsAppEnquiry = () => {
    const loggedOrder = recordEnquiryOrder({
      itemTitle: product.title,
      productId: product.id,
      category: product.category,
      size: selectedSize,
      price: product.price,
      customNotes: isCustomSize && customNotes.trim() ? customNotes.trim() : undefined,
      paymentStatus: 'WhatsApp Enquiry (Direct)',
    });

    const message = buildOrderWhatsAppMessage(loggedOrder);
    openWhatsAppChat(BOUTIQUE_INFO.whatsappDigits, message);
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-[#1C1917]/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5 animate-fade-in"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-5xl bg-[#FAF8F5] rounded-2xl border border-[#E7E0D8] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[92vh] md:h-[min(90vh,760px)] animate-modal-in"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-[#FAF8F5]/95 border border-[#E7E0D8] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF8F5] flex items-center justify-center transition-colors shadow-sm cursor-pointer"
            aria-label="Close product details"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Left: Gallery (Constrained cleanly inside modal height) */}
          <div className="md:col-span-5 bg-[#F3EFEA] p-3.5 sm:p-5 flex flex-col gap-3 min-h-0 h-56 sm:h-64 md:h-full overflow-hidden">
            <div className="relative flex-1 min-h-0 w-full rounded-xl overflow-hidden bg-[#FAF8F5] border border-[#E7E0D8]">
              <SmartImage
                src={currentImg}
                alt={product.title}
                loading="eager"
                style={buildImageStyle(currentTransform)}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                {discountPct && (
                  <span className="px-2.5 py-1 rounded-full bg-[#9A6B42] text-[#FAF8F5] text-[10px] font-semibold uppercase tracking-wider">
                    {discountPct}% OFF
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5]/92 text-[#1C1917] text-[10px] font-semibold uppercase tracking-wider border border-[#E7E0D8]">
                    <Sparkles className="w-3 h-3 text-[#9A6B42]" />
                    {product.badge}
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail Switcher */}
            <div className="hidden md:grid grid-cols-2 gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setActivePhoto('primary')}
                className={`flex items-center gap-2 p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                  activePhoto === 'primary'
                    ? 'border-[#9A6B42] bg-[#FAF8F5] shadow-xs'
                    : 'border-[#E7E0D8] bg-[#FAF8F5]/50 hover:border-[#9A6B42]/50'
                }`}
              >
                <img
                  src={product.primaryImage}
                  alt="Full Look"
                  className="w-10 h-12 object-cover rounded-lg shrink-0"
                />
                <span className="text-xs font-medium text-[#1C1917]">Editorial Look</span>
              </button>

              <button
                type="button"
                onClick={() => setActivePhoto('hover')}
                className={`flex items-center gap-2 p-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                  activePhoto === 'hover'
                    ? 'border-[#9A6B42] bg-[#FAF8F5] shadow-xs'
                    : 'border-[#E7E0D8] bg-[#FAF8F5]/50 hover:border-[#9A6B42]/50'
                }`}
              >
                <img
                  src={product.hoverImage || product.primaryImage}
                  alt="Embroidery Close-Up"
                  className="w-10 h-12 object-cover rounded-lg shrink-0"
                />
                <span className="text-xs font-medium text-[#1C1917]">Handwork Detail</span>
              </button>
            </div>
          </div>

          {/* Right: Flex Column with Top Scrollable Area & Always-Pinned Bottom Action Bar */}
          <div className="md:col-span-7 flex flex-col min-h-0 h-full max-h-[90vh] bg-[#FAF8F5] overflow-hidden">
            {/* Top Scrollable Content Area */}
            <div className="flex-1 min-h-0 overflow-y-auto warm-scrollbar p-5 sm:p-7 pb-4 space-y-4">
              {/* Mobile photo toggle */}
              <div className="flex md:hidden gap-2">
                <button
                  type="button"
                  onClick={() => setActivePhoto('primary')}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium border ${
                    activePhoto === 'primary'
                      ? 'bg-[#1C1917] text-[#FAF8F5] border-[#1C1917]'
                      : 'bg-[#F3EFEA] text-[#1C1917] border-[#E7E0D8]'
                  }`}
                >
                  Editorial Look
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhoto('hover')}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium border ${
                    activePhoto === 'hover'
                      ? 'bg-[#1C1917] text-[#FAF8F5] border-[#1C1917]'
                      : 'bg-[#F3EFEA] text-[#1C1917] border-[#E7E0D8]'
                  }`}
                >
                  Handwork Detail
                </button>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A6B42] font-semibold">
                  {product.category}
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-tight mt-0.5 pr-8">
                  {product.title}
                </h2>

                <div className="flex items-baseline gap-3 mt-2.5 flex-wrap">
                  <span className="text-2xl font-semibold text-[#1C1917]">
                    {formatINR(product.price)}
                  </span>
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <span className="text-sm text-[#1C1917]/45 line-through">
                      {formatINR(product.compareAtPrice)}
                    </span>
                  )}
                  {discountPct && (
                    <span className="text-xs font-semibold text-[#9A6B42]">
                      Save {formatINR((product.compareAtPrice || 0) - product.price)} ({discountPct}
                      % off)
                    </span>
                  )}
                </div>
              </div>

              {/* Urgency Countdown & Coupon Copy Strip */}
              {(discountPct || siteConfig.promoEnabled) && !countdown.expired && (
                <div className="p-2.5 sm:p-3 rounded-xl bg-[#F3EFEA] border border-[#9A6B42]/35 flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1917]">
                    <Clock className="w-3.5 h-3.5 text-[#9A6B42]" />
                    <span>Offer ends in</span>
                    <span className="font-mono font-semibold text-[#9A6B42]">
                      {countdown.days}d : {countdown.hours}h : {countdown.minutes}m :{' '}
                      {countdown.seconds}s
                    </span>
                  </div>

                  {siteConfig.couponCode && (
                    <button
                      type="button"
                      onClick={handleCopyCoupon}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#9A6B42] text-[11px] font-semibold text-[#1C1917] hover:bg-[#9A6B42] hover:text-[#FAF8F5] transition-colors cursor-pointer"
                    >
                      <Tag className="w-3 h-3" />
                      <span>
                        {copiedCoupon
                          ? 'Copied!'
                          : `Extra ${siteConfig.discountPercent}%: ${siteConfig.couponCode}`}
                      </span>
                      {copiedCoupon ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              )}

              {/* Size Selector (Prominently Positioned) */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.16em] font-semibold text-[#1C1917]">
                    Select Size
                  </span>
                  <button
                    type="button"
                    onClick={() => setSizeChartOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A6B42] underline underline-offset-4 hover:text-[#1C1917] cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Size Guide</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const isCustom = size === 'Custom Stitching (Send Measurements)';
                    const active = selectedSize === size;
                    const stockCount = getProductSizeStock(product, size);
                    const soldOut = stockCount === 0;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size);
                          setNotifySent(false);
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border flex items-center gap-1.5 ${
                          active
                            ? soldOut
                              ? 'bg-amber-950 text-[#FAF8F5] border-amber-950'
                              : 'bg-[#1C1917] text-[#FAF8F5] border-[#1C1917] shadow-sm'
                            : soldOut
                            ? 'bg-[#F3EFEA] text-[#1C1917]/45 border-[#E7E0D8] line-through'
                            : isCustom
                            ? 'bg-[#9A6B42]/10 text-[#9A6B42] border-[#9A6B42] hover:bg-[#9A6B42] hover:text-[#FAF8F5]'
                            : 'bg-[#FAF8F5] text-[#1C1917] border-[#E7E0D8] hover:border-[#9A6B42]'
                        }`}
                      >
                        {isCustom && <Scissors className="w-3.5 h-3.5" />}
                        <span>{isCustom ? 'Custom Stitching' : size}</span>
                        {soldOut && (
                          <span className="text-[9px] no-underline uppercase ml-0.5">(Out)</span>
                        )}
                        {!soldOut && stockCount <= 2 && !isCustom && (
                          <span className="text-[9px] text-[#9A6B42] font-semibold">
                            ({stockCount} left)
                          </span>
                        )}
                        {active && !soldOut && <Check className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>

                {/* Notify Me When Available Prompt for Sold-Out Size */}
                {!isSelectedSizeAvailable && (
                  <form
                    onSubmit={handleNotifySubmit}
                    className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2 animate-fade-in"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-950">
                      <Bell className="w-3.5 h-3.5 text-[#9A6B42]" />
                      <span>
                        Size &ldquo;{selectedSize}&rdquo; is Sold Out — Notify Me When Available
                      </span>
                    </div>
                    {notifySent ? (
                      <p className="text-xs text-emerald-800 font-medium">
                        You&apos;re on the priority restock list! We&apos;ll message {notifyContact} on
                        WhatsApp/Email.
                      </p>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={notifyContact}
                          onChange={(e) => setNotifyContact(e.target.value)}
                          placeholder="WhatsApp (+91) or Gmail"
                          className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs focus:outline-none focus:border-[#9A6B42]"
                        />
                        <button
                          type="submit"
                          className="px-3.5 py-1.5 rounded-lg bg-[#1C1917] text-[#FAF8F5] text-xs font-semibold hover:bg-[#9A6B42] cursor-pointer"
                        >
                          Notify Me
                        </button>
                      </div>
                    )}
                  </form>
                )}

                {isCustomSize && (
                  <div className="p-3 rounded-xl bg-[#F3EFEA] border border-[#9A6B42]/40 space-y-1.5 animate-fade-in">
                    <label className="block text-xs font-semibold text-[#1C1917]">
                      Custom Stitching Measurements / Notes (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={customNotes}
                      onChange={(e) => setCustomNotes(e.target.value)}
                      placeholder="e.g., Blouse bust 35&quot;, elbow sleeves 10&quot;, back boat neck..."
                      className="w-full rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] px-3 py-1.5 text-xs text-[#1C1917] focus:outline-none focus:border-[#9A6B42]"
                    />
                  </div>
                )}
              </div>

              {/* Fabric & Handwork Specs */}
              <div className="p-3.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-1">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
                  Fabric &amp; Craftsmanship
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#1C1917]">
                  {product.fabricAndHandwork}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-[#1C1917]/78 leading-relaxed">
                {product.description}
              </p>

              {/* Design Story & Craft History Accordion */}
              {(product.craftOrigin || product.artisanHours || product.stylingNote) && (
                <div className="rounded-2xl bg-[#F3EFEA]/85 border border-[#9A6B42]/30 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setCraftOpen((v) => !v)}
                    className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer hover:bg-[#F3EFEA]"
                  >
                    <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Design Story &amp; Craft History</span>
                    </span>
                    {craftOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#9A6B42]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#9A6B42]" />
                    )}
                  </button>

                  {craftOpen && (
                    <div className="px-4 pb-4 space-y-2.5 border-t border-[#E7E0D8]/80 pt-3">
                      {product.craftOrigin && (
                        <div className="space-y-0.5">
                          <p className="text-[11px] font-semibold text-[#1C1917]">
                            Weave &amp; Heritage Origin
                          </p>
                          <p className="font-editorial italic text-[17px] leading-snug text-[#1C1917]/90">
                            {product.craftOrigin}
                          </p>
                        </div>
                      )}

                      {product.artisanHours && (
                        <div className="space-y-0.5 pt-1.5 border-t border-[#E7E0D8]">
                          <p className="text-[11px] font-semibold text-[#1C1917]">
                            Artisan Hours &amp; Detailing
                          </p>
                          <p className="text-xs text-[#1C1917]/75 leading-relaxed">
                            {product.artisanHours}
                          </p>
                        </div>
                      )}

                      {product.stylingNote && (
                        <div className="space-y-0.5 pt-1.5 border-t border-[#E7E0D8]">
                          <p className="text-[11px] font-semibold text-[#1C1917]">
                            Styling &amp; Occasion Note
                          </p>
                          <p className="text-xs text-[#1C1917]/75 leading-relaxed">
                            {product.stylingNote}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 text-[11px] text-[#1C1917]/70 pb-1">
                <div className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-[#9A6B42] shrink-0" />
                  <span>{product.deliveryEstimate || 'Pan-India Insured Dispatch'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#9A6B42] shrink-0" />
                  <span>Handcrafted in Vijayawada</span>
                </div>
              </div>
            </div>

            {/* Sticky Bottom Action Bar — Always Pinned & Visible */}
            <div className="shrink-0 px-5 sm:px-7 py-3.5 sm:py-4 border-t border-[#E7E0D8] bg-[#FAF8F5] space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!isSelectedSizeAvailable}
                  onClick={handleAddToBag}
                  className={`py-3 px-5 rounded-full text-xs sm:text-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition-all ${
                    isSelectedSizeAvailable
                      ? 'bg-[#1C1917] text-[#FAF8F5] hover:bg-[#9A6B42] shadow-md cursor-pointer'
                      : 'bg-[#E7E0D8] text-[#1C1917]/45 cursor-not-allowed'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isSelectedSizeAvailable ? 'Add to Bag' : 'Size Sold Out'}</span>
                </button>

                <button
                  type="button"
                  disabled={!isSelectedSizeAvailable}
                  onClick={handleBuyNow}
                  className={`py-3 px-5 rounded-full border text-xs sm:text-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition-colors ${
                    isSelectedSizeAvailable
                      ? 'border-[#9A6B42] text-[#9A6B42] hover:bg-[#9A6B42] hover:text-[#FAF8F5] cursor-pointer'
                      : 'border-[#E7E0D8] text-[#1C1917]/40 cursor-not-allowed'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Buy Now (UPI / WhatsApp)</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleDirectWhatsAppEnquiry}
                className="w-full py-1.5 text-[11px] font-semibold text-[#1C1917]/75 hover:text-[#9A6B42] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#9A6B42]" />
                <span>Or Order / Enquire Directly on WhatsApp (+91 93467 46514)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <SizeChartModal open={sizeChartOpen} onClose={() => setSizeChartOpen(false)} />
    </>
  );
};
