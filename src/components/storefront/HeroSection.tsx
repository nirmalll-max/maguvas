import React from 'react';
import { ArrowRight, MessageCircle, Sparkles, Star } from 'lucide-react';
import { BOUTIQUE_INFO } from '../../data/boutiqueInfo';
import { useStore } from '../../context/StoreContext';

interface HeroSectionProps {
  onExplore: () => void;
  onBookCustomTailoring: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExplore,
  onBookCustomTailoring,
}) => {
  const { siteConfig } = useStore();

  return (
    <section className="relative w-full min-h-[540px] sm:min-h-[620px] lg:min-h-[680px] overflow-hidden bg-[#1C1917]">
      {/* Background Editorial Photography */}
      <img
        src={siteConfig.heroImage || '/images/hero-editorial.jpg'}
        alt="Maguva's Designing Hub — Bespoke Kanjeevaram Saree & Maggam Work Blouse"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src = '/images/hero-editorial.jpg';
        }}
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
      />

      {/* Editorial Warm Gradient Scrim */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#1C1917]/88 via-[#1C1917]/55 to-[#1C1917]/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/70 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full min-h-[540px] sm:min-h-[620px] lg:min-h-[680px] flex flex-col justify-end sm:justify-center py-14 sm:py-20">
        <div className="max-w-2xl space-y-5 sm:space-y-6">
          {/* Social Proof Pill */}
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#FAF8F5]/14 backdrop-blur-md border border-[#FAF8F5]/25 text-[#FAF8F5] text-xs tracking-wide">
            <span className="inline-flex items-center gap-1 text-[#F6C87B] font-semibold">
              <Star className="w-3.5 h-3.5 fill-[#F6C87B]" />
              {BOUTIQUE_INFO.rating}
            </span>
            <span className="opacity-60">•</span>
            <span>{BOUTIQUE_INFO.reviewCount} Google Reviews</span>
            <span className="opacity-60">•</span>
            <span>Est. {BOUTIQUE_INFO.estYear}</span>
          </div>

          <p className="text-[11px] sm:text-xs uppercase tracking-[0.28em] text-[#E6C9A8] font-medium flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            Vijayawada&apos;s Premier Couture Atelier
          </p>

          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl xl:text-[64px] font-semibold text-[#FAF8F5] leading-[1.06] tracking-tight">
            {siteConfig.heroHeadline}{' '}
            <span className="italic font-medium text-[#E6C9A8]">
              {siteConfig.heroHighlight}
            </span>{' '}
            Since 2012
          </h1>

          <p className="text-sm sm:text-base text-[#FAF8F5]/85 max-w-xl leading-relaxed">
            {siteConfig.heroSubheadline}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 rounded-full bg-[#FAF8F5] text-[#1C1917] text-xs sm:text-sm font-semibold tracking-wide hover:bg-[#9A6B42] hover:text-[#FAF8F5] transition-all duration-300 shadow-lg cursor-pointer"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onBookCustomTailoring}
              className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 rounded-full bg-[#1C1917]/55 backdrop-blur-md text-[#FAF8F5] border border-[#FAF8F5]/45 text-xs sm:text-sm font-medium tracking-wide hover:bg-[#FAF8F5]/15 hover:border-[#E6C9A8] transition-all duration-300 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#E6C9A8]" />
              <span>Book Custom Tailoring</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
