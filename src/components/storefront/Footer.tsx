import React from 'react';
import { Clock, Instagram, Lock, MapPin, MessageCircle, Phone, Star, Youtube } from 'lucide-react';
import { BOUTIQUE_INFO } from '../../data/boutiqueInfo';
import { Category } from '../../types';
import { useStore } from '../../context/StoreContext';

import { PolicyTopic } from './PolicyModal';

interface FooterProps {
  onSelectCategory: (cat: Category) => void;
  onOpenCustomPage: (slug: string) => void;
  onBookCustomTailoring: () => void;
  onOpenPolicy: (topic: PolicyTopic) => void;
  onOpenStaffPortal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onOpenCustomPage,
  onBookCustomTailoring,
  onOpenPolicy,
  onOpenStaffPortal,
}) => {
  const { siteConfig, categories, customPages } = useStore();
  const footerPages = customPages.filter((p) => p.published && p.showInFooter);

  return (
    <footer className="bg-[#1C1917] text-[#FAF8F5] border-t border-[#9A6B42]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div>
              <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#FAF8F5]">
                {BOUTIQUE_INFO.name}
              </h3>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C9A8] mt-1">
                {BOUTIQUE_INFO.tagline}
              </p>
            </div>
            <p className="text-xs text-[#FAF8F5]/70 leading-relaxed">
              Founded in {BOUTIQUE_INFO.estYear} in Vijayawada, our atelier brings together master
              Maggam karigars, handloom silk weavers, and bespoke tailors for brides, mothers, and
              festive celebrations across India.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF8F5]/10 border border-[#FAF8F5]/15 text-xs">
              <Star className="w-3.5 h-3.5 text-[#F6C87B] fill-[#F6C87B]" />
              <span>
                {BOUTIQUE_INFO.rating} ★ Rating ({BOUTIQUE_INFO.reviewCount} Reviews)
              </span>
            </div>
          </div>

          {/* Dynamic Categories + Custom Pages */}
          <div className="space-y-3.5">
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#E6C9A8] font-semibold">
              Collections &amp; Atelier
            </h4>
            <ul className="space-y-2.5 text-xs text-[#FAF8F5]/75">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.name);
                      document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="hover:text-[#E6C9A8] transition-colors cursor-pointer text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
              {footerPages.map((pg) => (
                <li key={pg.id}>
                  <button
                    type="button"
                    onClick={() => onOpenCustomPage(pg.slug)}
                    className="hover:text-[#E6C9A8] transition-colors cursor-pointer text-left"
                  >
                    {pg.title}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onBookCustomTailoring}
                  className="text-[#E6C9A8] underline underline-offset-4 hover:text-[#FAF8F5] transition-colors cursor-pointer"
                >
                  Book Custom Tailoring
                </button>
              </li>
            </ul>
          </div>

          {/* Boutique Address & Policies */}
          <div className="space-y-3.5">
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#E6C9A8] font-semibold">
              Atelier, Story &amp; Policies
            </h4>
            <div className="space-y-3 text-xs text-[#FAF8F5]/75 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E6C9A8] shrink-0 mt-0.5" />
                <span>{BOUTIQUE_INFO.address}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#E6C9A8] shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p>Mon: {BOUTIQUE_INFO.hours.monday}</p>
                  <p>Tue – Sat: {BOUTIQUE_INFO.hours.tueSat}</p>
                  <p>Sun: {BOUTIQUE_INFO.hours.sunday}</p>
                </div>
              </div>
              <div className="pt-1 flex flex-wrap gap-x-3 gap-y-1.5 text-[11px] text-[#E6C9A8]">
                <button
                  type="button"
                  onClick={() => onOpenPolicy('our_story')}
                  className="hover:underline cursor-pointer"
                >
                  Our Story
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('shipping')}
                  className="hover:underline cursor-pointer"
                >
                  Shipping Policy
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('returns')}
                  className="hover:underline cursor-pointer"
                >
                  Alterations &amp; Returns
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('privacy')}
                  className="hover:underline cursor-pointer"
                >
                  Privacy &amp; Terms
                </button>
              </div>
            </div>
          </div>

          {/* Connect */}
          <div className="space-y-3.5">
            <h4 className="text-xs uppercase tracking-[0.2em] text-[#E6C9A8] font-semibold">
              Concierge &amp; Social
            </h4>
            <div className="space-y-2.5 text-xs text-[#FAF8F5]/80">
              <a
                href={`tel:${BOUTIQUE_INFO.phoneDisplay.replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 hover:text-[#E6C9A8] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#E6C9A8]" />
                <span>{BOUTIQUE_INFO.phoneDisplay}</span>
              </a>
              <a
                href={BOUTIQUE_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-[#E6C9A8] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#E6C9A8]" />
                <span>WhatsApp Bridal Concierge</span>
              </a>
              <a
                href={siteConfig.youtubeUrl || BOUTIQUE_INFO.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-[#E6C9A8] transition-colors"
              >
                <Youtube className="w-4 h-4 text-[#E6C9A8]" />
                <span>YouTube: {siteConfig.youtubeHandle || BOUTIQUE_INFO.youtubeHandle}</span>
              </a>
              <a
                href={siteConfig.instagramUrl || BOUTIQUE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-[#E6C9A8] transition-colors"
              >
                <Instagram className="w-4 h-4 text-[#E6C9A8]" />
                <span>Instagram: {siteConfig.instagramHandle || BOUTIQUE_INFO.instagramHandle}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#FAF8F5]/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#FAF8F5]/55">
          <p>
            © {new Date().getFullYear()} {BOUTIQUE_INFO.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span>Handcrafted in Vijayawada • Pan-India Shipping</span>
            <span className="opacity-35">•</span>
            <a
              href="#/admin"
              onClick={(e) => {
                e.preventDefault();
                onOpenStaffPortal();
              }}
              className="inline-flex items-center gap-1 text-[#FAF8F5]/50 hover:text-[#E6C9A8] transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>Staff Login</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
