import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, Flame, Tag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCountdown } from '../../hooks/useCountdown';

export const PromoCountdownBanner: React.FC = () => {
  const { siteConfig, showToast } = useStore();
  const countdown = useCountdown(siteConfig.promoEndsAt);
  const [collapsed, setCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!siteConfig.promoEnabled || countdown.expired) {
    return null;
  }

  const handleCopyCoupon = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.couponCode);
      setCopied(true);
      showToast(`Coupon ${siteConfig.couponCode} copied!`);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast(`Use code ${siteConfig.couponCode} at checkout`);
    }
  };

  return (
    <div className="bg-gradient-to-r from-[#F3EFEA] via-[#FAF8F5] to-[#F3EFEA] border-b border-[#9A6B42]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {collapsed ? (
          <div className="py-1.5 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#9A6B42] font-semibold">
              <Tag className="w-3.5 h-3.5" />
              <span>
                {siteConfig.discountPercent}% OFF Festive Offer Active • Code:{' '}
                <strong>{siteConfig.couponCode}</strong>
              </span>
            </span>
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1C1917] hover:text-[#9A6B42] cursor-pointer"
            >
              <span>Show Timer</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="py-2.5 sm:py-3 flex flex-col md:flex-row items-center justify-between gap-2.5 text-xs">
            <div className="flex items-center gap-2 text-center md:text-left">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#9A6B42]/15 text-[#9A6B42] shrink-0">
                <Flame className="w-3.5 h-3.5" />
              </span>
              <p className="font-medium text-[#1C1917]">
                {siteConfig.promoTitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {/* Live DD : HH : MM : SS Countdown */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1C1917] text-[#FAF8F5] font-mono text-[11px] tracking-wider shadow-xs">
                <span className="text-[#E6C9A8] font-sans font-semibold text-[10px] uppercase mr-0.5">
                  Ends in
                </span>
                <span>{countdown.days}d</span>
                <span className="text-[#9A6B42]">:</span>
                <span>{countdown.hours}h</span>
                <span className="text-[#9A6B42]">:</span>
                <span>{countdown.minutes}m</span>
                <span className="text-[#9A6B42]">:</span>
                <span>{countdown.seconds}s</span>
              </div>

              {/* Coupon Copy Pill */}
              {siteConfig.couponCode && (
                <button
                  type="button"
                  onClick={handleCopyCoupon}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#9A6B42] text-[#1C1917] hover:bg-[#9A6B42] hover:text-[#FAF8F5] text-[11px] font-semibold transition-colors cursor-pointer"
                  title="Copy coupon code"
                >
                  <span>Code: {siteConfig.couponCode}</span>
                  {copied ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setCollapsed(true)}
                className="p-1 text-[#1C1917]/55 hover:text-[#1C1917] cursor-pointer"
                aria-label="Collapse festive offer bar"
                title="Minimize offer bar"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
