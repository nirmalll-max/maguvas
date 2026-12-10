import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Instagram, Play, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { InstagramReel } from '../../types';
import { SmartImage } from '../common/SmartImage';

interface InstagramCarouselProps {
  onOpenReel: (reelIndex: number) => void;
  onShopProductId: (productId: string) => void;
}

export const InstagramCarousel: React.FC<InstagramCarouselProps> = ({
  onOpenReel,
  onShopProductId,
}) => {
  const { instagramReels, siteConfig } = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const delta = direction === 'left' ? -320 : 320;
    scrollRef.current.scrollBy({ left: delta, behavior: 'smooth' });
  };

  if (instagramReels.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 bg-[#F3EFEA]/65 border-b border-[#E7E0D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#9A6B42] hover:text-[#1C1917] font-semibold mb-1 transition-colors"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>As Seen on Instagram • {siteConfig.instagramHandle}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              Atelier Diaries &amp; Real Brides
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1C1917] text-[#FAF8F5] hover:bg-[#9A6B42] text-xs font-semibold transition-colors shadow-xs"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>Follow {siteConfig.instagramHandle}</span>
            </a>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollByAmount('left')}
                className="w-9 h-9 rounded-full border border-[#E7E0D8] bg-[#FAF8F5] text-[#1C1917] hover:border-[#9A6B42] hover:text-[#9A6B42] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByAmount('right')}
                className="w-9 h-9 rounded-full border border-[#E7E0D8] bg-[#FAF8F5] text-[#1C1917] hover:border-[#9A6B42] hover:text-[#9A6B42] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal 9:16 Vertical Cards */}
        <div
          ref={scrollRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory"
        >
          {instagramReels.map((reel: InstagramReel, idx: number) => (
            <div
              key={reel.id}
              onClick={() => onOpenReel(idx)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onOpenReel(idx);
              }}
              className="group relative w-[210px] sm:w-[235px] aspect-[9/16] shrink-0 rounded-2xl overflow-hidden bg-[#1C1917] border border-[#E7E0D8] shadow-sm hover:shadow-xl transition-all duration-300 snap-start cursor-pointer"
            >
              {reel.mediaType === 'video' ? (
                <video
                  src={reel.mediaUrl}
                  poster={reel.posterUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <SmartImage
                  src={reel.mediaUrl}
                  alt={reel.title}
                  placeholderLabel={siteConfig.instagramHandle}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/90 via-[#1C1917]/15 to-[#1C1917]/30" />

              {/* Top Play Indicator */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C1917]/55 backdrop-blur-md text-[#FAF8F5] text-[10px] font-medium border border-[#FAF8F5]/20">
                  <Play className="w-2.5 h-2.5 fill-[#FAF8F5]" />
                  {reel.viewsLabel ? `${reel.viewsLabel} views` : 'Reel'}
                </span>
                <span className="w-8 h-8 rounded-full bg-[#FAF8F5]/20 backdrop-blur-md flex items-center justify-center text-[#FAF8F5] group-hover:bg-[#9A6B42] transition-colors">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
              </div>

              {/* Bottom Handle, Title + Shop This Design Pill */}
              <div className="absolute bottom-3 left-3 right-3 space-y-2 text-left">
                <a
                  href={siteConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-[10px] font-medium text-[#E6C9A8] hover:text-[#FAF8F5] transition-colors"
                >
                  <Instagram className="w-2.5 h-2.5" />
                  <span>{siteConfig.instagramHandle}</span>
                </a>
                <p className="font-editorial text-lg leading-snug text-[#FAF8F5] font-semibold line-clamp-2">
                  {reel.title}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onShopProductId(reel.linkedProductId);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#FAF8F5]/95 text-[#1C1917] text-[11px] font-semibold tracking-wide hover:bg-[#9A6B42] hover:text-[#FAF8F5] transition-colors shadow-sm cursor-pointer"
                >
                  <ShoppingBag className="w-3 h-3" />
                  <span>Shop This Design</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
