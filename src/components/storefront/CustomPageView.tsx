import React, { useMemo } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { CustomPage, Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from './ProductCard';
import { useCountdown } from '../../hooks/useCountdown';

interface CustomPageViewProps {
  page: CustomPage | undefined;
  onBackHome: () => void;
  onSelectProduct: (product: Product) => void;
}

export const CustomPageView: React.FC<CustomPageViewProps> = ({
  page,
  onBackHome,
  onSelectProduct,
}) => {
  const { products, siteConfig } = useStore();
  const countdown = useCountdown(siteConfig.promoEndsAt);

  const linkedProducts = useMemo(() => {
    if (!page) return [];
    if (!page.linkedCategory || page.linkedCategory === 'All') return products.slice(0, 8);
    return products.filter((p) => p.category === page.linkedCategory);
  }, [page, products]);

  if (!page || !page.published) {
    return (
      <section className="py-24 px-4 text-center space-y-4">
        <h1 className="font-editorial text-4xl font-semibold text-[#1C1917]">
          Page Not Found
        </h1>
        <p className="text-sm text-[#1C1917]/65">
          This custom boutique page is currently unpublished or unavailable.
        </p>
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs font-semibold hover:bg-[#9A6B42] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Storefront</span>
        </button>
      </section>
    );
  }

  return (
    <div className="bg-[#FAF8F5]">
      {/* Page Hero */}
      <section className="relative min-h-[380px] sm:min-h-[440px] flex items-center overflow-hidden bg-[#1C1917]">
        <img
          src={page.heroImage || '/images/hero-editorial.jpg'}
          alt={page.heroHeadline}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/images/hero-editorial.jpg';
          }}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1C1917]/88 via-[#1C1917]/60 to-[#1C1917]/25" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full space-y-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF8F5]/15 backdrop-blur-md border border-[#FAF8F5]/25 text-[#FAF8F5] text-xs font-medium hover:bg-[#9A6B42] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Collections</span>
          </button>

          <p className="text-[11px] uppercase tracking-[0.22em] text-[#E6C9A8] font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{page.title}</span>
          </p>

          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#FAF8F5] max-w-3xl leading-tight">
            {page.heroHeadline}
          </h1>

          {page.heroSubtitle && (
            <p className="text-sm sm:text-base text-[#FAF8F5]/85 max-w-2xl leading-relaxed">
              {page.heroSubtitle}
            </p>
          )}
        </div>
      </section>

      {/* Rich Editorial Content */}
      <section className="py-12 border-b border-[#E7E0D8] bg-[#F3EFEA]/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {page.bodyText
            .split('\n')
            .filter(Boolean)
            .map((para, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'font-editorial text-2xl sm:text-3xl text-[#1C1917] leading-snug'
                    : 'text-sm text-[#1C1917]/80 leading-relaxed'
                }
              >
                {para}
              </p>
            ))}
        </div>
      </section>

      {/* Linked Product Collection */}
      {linkedProducts.length > 0 && (
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="pb-6 mb-8 border-b border-[#E7E0D8]">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A6B42] font-semibold">
                Curated for {page.title}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                {page.linkedCategory === 'All' ? 'Featured Creations' : page.linkedCategory}
              </h2>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
              {linkedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={onSelectProduct}
                  promoActive={siteConfig.promoEnabled}
                  countdown={countdown}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
