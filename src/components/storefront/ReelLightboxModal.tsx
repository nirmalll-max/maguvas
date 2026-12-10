import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Instagram, ShoppingBag, X } from 'lucide-react';
import { InstagramReel, Product } from '../../types';
import { formatINR } from '../../utils/formatters';
import { useStore } from '../../context/StoreContext';

interface ReelLightboxModalProps {
  reels: InstagramReel[];
  activeIndex: number | null;
  products: Product[];
  onClose: () => void;
  onChangeIndex: (newIndex: number) => void;
  onViewProduct: (product: Product) => void;
}

export const ReelLightboxModal: React.FC<ReelLightboxModalProps> = ({
  reels,
  activeIndex,
  products,
  onClose,
  onChangeIndex,
  onViewProduct,
}) => {
  const { siteConfig } = useStore();
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % reels.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + reels.length) % reels.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, reels.length, onClose, onChangeIndex]);

  if (activeIndex === null || !reels[activeIndex]) return null;

  const reel = reels[activeIndex];
  const linkedProduct = products.find((p) => p.id === reel.linkedProductId) || products[0];

  const handlePrev = () => onChangeIndex((activeIndex - 1 + reels.length) % reels.length);
  const handleNext = () => onChangeIndex((activeIndex + 1) % reels.length);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#FAF8F5] rounded-2xl overflow-hidden shadow-2xl border border-[#E7E0D8] grid grid-cols-1 md:grid-cols-2 animate-modal-in max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-[#1C1917]/70 text-[#FAF8F5] hover:bg-[#9A6B42] flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close Reel"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: 9:16 Media Stage */}
        <div className="relative bg-[#1C1917] flex items-center justify-center min-h-[380px] md:min-h-[560px] max-h-[60vh] md:max-h-[85vh]">
          {reel.mediaType === 'video' ? (
            <video
              key={reel.id}
              src={reel.mediaUrl}
              poster={reel.posterUrl}
              autoPlay
              loop
              controls
              playsInline
              className="w-full h-full object-cover max-h-[60vh] md:max-h-[85vh]"
            />
          ) : (
            <img
              src={reel.mediaUrl}
              alt={reel.title}
              className="w-full h-full object-cover max-h-[60vh] md:max-h-[85vh]"
            />
          )}

          {/* Prev / Next Controls */}
          {reels.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#FAF8F5]/85 text-[#1C1917] hover:bg-[#9A6B42] hover:text-[#FAF8F5] flex items-center justify-center shadow-md transition-colors cursor-pointer"
                aria-label="Previous Reel"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#FAF8F5]/85 text-[#1C1917] hover:bg-[#9A6B42] hover:text-[#FAF8F5] flex items-center justify-center shadow-md transition-colors cursor-pointer"
                aria-label="Next Reel"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Story Progress Pills */}
          <div className="absolute top-3 left-3 right-14 flex gap-1.5">
            {reels.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onChangeIndex(i)}
                className={`h-1 rounded-full flex-1 transition-all cursor-pointer ${
                  i === activeIndex ? 'bg-[#FAF8F5]' : 'bg-[#FAF8F5]/35'
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Right: Story Caption & Linked Outfit */}
        <div className="p-6 sm:p-8 flex flex-col justify-between bg-[#FAF8F5] overflow-y-auto warm-scrollbar">
          <div className="space-y-4">
            <a
              href={siteConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs text-[#9A6B42] hover:text-[#1C1917] font-semibold uppercase tracking-[0.18em] transition-colors"
            >
              <Instagram className="w-4 h-4" />
              <span>{siteConfig.instagramHandle}</span>
            </a>

            <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-tight">
              {reel.title}
            </h3>

            <p className="text-sm text-[#1C1917]/75 leading-relaxed">{reel.caption}</p>
          </div>

          {linkedProduct && (
            <div className="mt-6 pt-6 border-t border-[#E7E0D8] space-y-4">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
                Featured Outfit in This Reel
              </p>

              <div className="flex items-center gap-4 p-3 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8]">
                <img
                  src={linkedProduct.primaryImage}
                  alt={linkedProduct.title}
                  className="w-16 h-20 object-cover rounded-lg shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#9A6B42] font-medium truncate">
                    {linkedProduct.category}
                  </p>
                  <h4 className="font-editorial text-lg font-semibold text-[#1C1917] leading-snug line-clamp-2">
                    {linkedProduct.title}
                  </h4>
                  <p className="text-sm font-semibold text-[#1C1917] mt-1">
                    {formatINR(linkedProduct.price)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewProduct(linkedProduct);
                }}
                className="w-full py-3.5 px-5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold tracking-wide hover:bg-[#9A6B42] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>View Outfit &amp; Sizes</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
