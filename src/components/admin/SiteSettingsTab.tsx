import React, { useState } from 'react';
import {
  Activity,
  CalendarClock,
  CheckCircle2,
  Database,
  ImagePlus,
  KeyRound,
  Save,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { compressImageFile, getLocalStorageUsageStats } from '../../utils/formatters';

function toDatetimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export const SiteSettingsTab: React.FC = () => {
  const { siteConfig, products, waitlist, updateSiteConfig, showToast } = useStore();
  const storageStats = getLocalStorageUsageStats();
  const hasRazorpayKey = Boolean(import.meta.env?.VITE_RAZORPAY_KEY_ID);
  const hasWhatsAppWebhook = Boolean(import.meta.env?.VITE_WHATSAPP_WEBHOOK_URL);
  const hasDelhiveryProxy = import.meta.env?.VITE_USE_DELHIVERY_PROXY === 'true';

  const [announcementText, setAnnouncementText] = useState(siteConfig.announcementText);
  const [heroHeadline, setHeroHeadline] = useState(siteConfig.heroHeadline);
  const [heroHighlight, setHeroHighlight] = useState(siteConfig.heroHighlight);
  const [heroSubheadline, setHeroSubheadline] = useState(siteConfig.heroSubheadline);
  const [heroImage, setHeroImage] = useState(siteConfig.heroImage);
  const [instagramHandle, setInstagramHandle] = useState(siteConfig.instagramHandle);
  const [instagramUrl, setInstagramUrl] = useState(siteConfig.instagramUrl);
  const [youtubeHandle, setYoutubeHandle] = useState(siteConfig.youtubeHandle);
  const [youtubeUrl, setYoutubeUrl] = useState(siteConfig.youtubeUrl);

  const [promoEnabled, setPromoEnabled] = useState(siteConfig.promoEnabled);
  const [promoTitle, setPromoTitle] = useState(siteConfig.promoTitle);
  const [couponCode, setCouponCode] = useState(siteConfig.couponCode);
  const [discountPercent, setDiscountPercent] = useState(String(siteConfig.discountPercent));
  const [promoEndsLocal, setPromoEndsLocal] = useState(
    toDatetimeLocalValue(siteConfig.promoEndsAt)
  );
  const [adminPin, setAdminPin] = useState(siteConfig.adminPin);
  const [uploadingHero, setUploadingHero] = useState(false);

  const handleHeroUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setUploadingHero(true);
    try {
      const compressed = await compressImageFile(file, 1400, 900, 240 * 1024);
      setHeroImage(compressed);
      showToast('Hero banner image compressed & ready');
    } catch {
      showToast('Could not process hero image');
    } finally {
      setUploadingHero(false);
    }
  };

  const applyPresetHours = (hours: number) => {
    const target = new Date(Date.now() + hours * 3600 * 1000);
    setPromoEndsLocal(toDatetimeLocalValue(target.toISOString()));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedEnd = promoEndsLocal
      ? new Date(promoEndsLocal).toISOString()
      : siteConfig.promoEndsAt;

    updateSiteConfig({
      announcementText: announcementText.trim(),
      heroHeadline: heroHeadline.trim() || 'Crafting Bespoke',
      heroHighlight: heroHighlight.trim() || 'Ethnic Elegance',
      heroSubheadline: heroSubheadline.trim(),
      heroImage: heroImage.trim() || '/images/hero-editorial.jpg',
      instagramHandle: instagramHandle.trim() || '@maguvas_designing_hub',
      instagramUrl:
        instagramUrl.trim() || 'https://www.instagram.com/maguvas_designing_hub',
      youtubeHandle: youtubeHandle.trim() || '@Maguvasdesigninghub',
      youtubeUrl: youtubeUrl.trim() || 'https://www.youtube.com/@Maguvasdesigninghub',
      promoEnabled,
      promoTitle: promoTitle.trim(),
      couponCode: couponCode.trim().toUpperCase(),
      discountPercent: Math.max(1, Math.min(80, Number(discountPercent) || 15)),
      promoEndsAt: parsedEnd,
      adminPin: adminPin.trim() || '9346',
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Promo Countdown & Coupon Editor */}
        <div className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
              <Tag className="w-4 h-4" />
              <span>Festive Offer &amp; Countdown Timer</span>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1C1917] cursor-pointer">
              <input
                type="checkbox"
                checked={promoEnabled}
                onChange={(e) => setPromoEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#9A6B42] cursor-pointer"
              />
              <span>{promoEnabled ? 'Sale Banner Active' : 'Sale Banner Hidden'}</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Promo Banner Text
            </label>
            <input
              type="text"
              value={promoTitle}
              onChange={(e) => setPromoTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Active Coupon Code
              </label>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="MAGUVA15"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm uppercase font-semibold focus:outline-none focus:border-[#9A6B42]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Coupon Discount (%)
              </label>
              <input
                type="number"
                min="1"
                max="80"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#1C1917]">
              Countdown Timer Ends At
            </label>
            <div className="relative">
              <CalendarClock className="w-4 h-4 text-[#9A6B42] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="datetime-local"
                value={promoEndsLocal}
                onChange={(e) => setPromoEndsLocal(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => applyPresetHours(24)}
                className="px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] text-[11px] font-medium hover:border-[#9A6B42] cursor-pointer"
              >
                +24 Hours
              </button>
              <button
                type="button"
                onClick={() => applyPresetHours(72)}
                className="px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] text-[11px] font-medium hover:border-[#9A6B42] cursor-pointer"
              >
                +3 Days
              </button>
              <button
                type="button"
                onClick={() => applyPresetHours(168)}
                className="px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] text-[11px] font-medium hover:border-[#9A6B42] cursor-pointer"
              >
                +7 Days
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E7E0D8] space-y-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
              <KeyRound className="w-3.5 h-3.5" />
              <span>Portal Access PIN</span>
            </div>
            <input
              type="text"
              value={adminPin}
              onChange={(e) => setAdminPin(e.target.value)}
              placeholder="9346"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
            />
          </div>
        </div>

        {/* Right: Hero & Announcement Editor */}
        <div className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
            <Sparkles className="w-4 h-4" />
            <span>Hero &amp; Announcement Content</span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Top Announcement Bar Text
            </label>
            <input
              type="text"
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs sm:text-sm focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Hero Headline Start
              </label>
              <input
                type="text"
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Italic Highlight Phrase
              </label>
              <input
                type="text"
                value={heroHighlight}
                onChange={(e) => setHeroHighlight(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm italic focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Hero Subheadline
            </label>
            <textarea
              rows={3}
              value={heroSubheadline}
              onChange={(e) => setHeroSubheadline(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs sm:text-sm focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#1C1917]">
              Hero Background Image
            </label>
            <div className="flex items-center gap-3">
              <img
                src={heroImage}
                alt="Hero preview"
                className="w-24 h-16 object-cover rounded-xl border border-[#E7E0D8] shrink-0"
              />
              <div className="flex-1 space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  id="hero-img-upload"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleHeroUpload(file);
                  }}
                />
                <label
                  htmlFor="hero-img-upload"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] hover:border-[#9A6B42] text-xs font-semibold cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#9A6B42]" />
                  <span>{uploadingHero ? 'Compressing...' : 'Upload Hero Photo'}</span>
                </label>
                <input
                  type="text"
                  value={heroImage}
                  onChange={(e) => setHeroImage(e.target.value)}
                  placeholder="Or paste image URL..."
                  className="w-full px-3 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] text-[11px] focus:outline-none focus:border-[#9A6B42]"
                />
              </div>
            </div>
          </div>

          {/* Social Links Editor */}
          <div className="pt-4 border-t border-[#E7E0D8] space-y-3">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
              Official Social Links
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                  Instagram Handle
                </label>
                <input
                  type="text"
                  value={instagramHandle}
                  onChange={(e) => setInstagramHandle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                  Instagram Profile URL
                </label>
                <input
                  type="url"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                  YouTube Handle
                </label>
                <input
                  type="text"
                  value={youtubeHandle}
                  onChange={(e) => setYoutubeHandle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                  YouTube Profile URL
                </label>
                <input
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#1C1917] text-[#FAF8F5] text-sm font-semibold hover:bg-[#9A6B42] transition-colors shadow-md cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Publish Site &amp; Promo Updates</span>
        </button>
      </div>

      {/* System Health & Pan-India Readiness Check Panel */}
      <div className="p-6 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E7E0D8]">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
            <Activity className="w-4 h-4" />
            <span>System Health &amp; Pan-India Readiness Check</span>
          </div>

          {/* LocalStorage Quota Usage Meter */}
          <div className="flex items-center gap-3 text-xs">
            <Database className="w-4 h-4 text-[#9A6B42]" />
            <div className="w-36">
              <div className="flex justify-between text-[10px] font-medium text-[#1C1917]/75 mb-1">
                <span>Demo Storage</span>
                <span>
                  {storageStats.usedKB} / {storageStats.quotaKB} KB ({storageStats.percentUsed}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    storageStats.percentUsed > 80 ? 'bg-red-700' : 'bg-[#9A6B42]'
                  }`}
                  style={{ width: `${Math.max(4, storageStats.percentUsed)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {[
            {
              title: 'Storefront & Size Inventory',
              status: `${products.length} Designs • ${waitlist.length} Waitlist`,
              ready: true,
              note: 'Zero-negative per-size stock guardrails active',
            },
            {
              title: 'All-India Pincode Engine',
              status: 'Active (All States + NSZ)',
              ready: true,
              note: 'Auto-fills City/State, detects Prepaid-Only & NSZ',
            },
            {
              title: 'Customer Auth Gate',
              status: 'Mobile (+91) + Gmail + OTP',
              ready: true,
              note: 'Strict ^[6-9]\\d{9}$ phone normalization enforced',
            },
            {
              title: 'WhatsApp Automation',
              status: hasWhatsAppWebhook ? 'Live Webhook Connected' : 'Demo Dispatch Active',
              ready: true,
              note: hasWhatsAppWebhook
                ? 'Sending via VITE_WHATSAPP_WEBHOOK_URL'
                : 'Add VITE_WHATSAPP_WEBHOOK_URL in .env for cloud send',
            },
            {
              title: 'Razorpay Keys (Test / Live)',
              status: hasRazorpayKey ? 'Key Configured (Live/Test)' : 'Demo Sandbox Fallback',
              ready: hasRazorpayKey,
              note: hasRazorpayKey
                ? 'Official checkout.razorpay.com enabled'
                : 'Add VITE_RAZORPAY_KEY_ID in .env before go-live',
            },
            {
              title: 'Delhivery API Proxy',
              status: hasDelhiveryProxy ? 'Edge Proxy (/api/delhivery)' : 'Simulation Engine Active',
              ready: hasDelhiveryProxy,
              note: hasDelhiveryProxy
                ? 'Server-side Authorization Token proxy enabled'
                : 'Set VITE_USE_DELHIVERY_PROXY=true with /api/delhivery',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1C1917]">{item.title}</span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    item.ready
                      ? 'bg-emerald-950/12 text-emerald-900'
                      : 'bg-amber-950/12 text-amber-900'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{item.ready ? 'Ready' : 'Sandbox'}</span>
                </span>
              </div>
              <p className="text-xs font-semibold text-[#9A6B42]">{item.status}</p>
              <p className="text-[11px] text-[#1C1917]/65">{item.note}</p>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};
