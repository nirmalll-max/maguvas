import React from 'react';
import { Clock, Eye, Sparkles } from 'lucide-react';
import { Product } from '../../types';
import { buildImageStyle, formatINR } from '../../utils/formatters';
import { CountdownParts } from '../../hooks/useCountdown';
import { SmartImage } from '../common/SmartImage';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  promoActive?: boolean;
  countdown?: CountdownParts;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  promoActive,
  countdown,
}) => {
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  return (
    <article
      onClick={() => onSelect(product)}
      className="group cursor-pointer flex flex-col"
    >
      {/* 3:4 Portrait Container with Crossfade & 300ms Zoom */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F3EFEA] border border-[#E7E0D8]">
        {/* Primary Image */}
        <SmartImage
          src={product.primaryImage}
          alt={product.title}
          placeholderLabel={product.category}
          style={buildImageStyle(product.primaryTransform)}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-0"
        />

        {/* Secondary / Embroidery Close-Up Image */}
        <SmartImage
          src={product.hoverImage || product.primaryImage}
          alt={`${product.title} embroidery detail`}
          placeholderLabel={product.category}
          style={buildImageStyle(product.hoverTransform)}
          className="absolute inset-0 w-full h-full object-cover opacity-0 scale-100 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:scale-[1.06]"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-1.5 pointer-events-none">
          <div className="flex flex-col items-start gap-1">
            {discountPct && (
              <span className="px-2.5 py-1 rounded-full bg-[#9A6B42] text-[#FAF8F5] text-[10px] font-semibold uppercase tracking-wider shadow-xs">
                {discountPct}% OFF
              </span>
            )}
            {product.badge && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5]/92 backdrop-blur-sm text-[#1C1917] text-[10px] font-semibold uppercase tracking-wider border border-[#E7E0D8] shadow-xs">
                <Sparkles className="w-2.5 h-2.5 text-[#9A6B42]" />
                {product.badge}
              </span>
            )}
          </div>

          {!product.inStock && (
            <span className="ml-auto px-2.5 py-1 rounded-full bg-[#1C1917]/88 text-[#FAF8F5] text-[10px] font-semibold uppercase tracking-wider">
              Sold Out
            </span>
          )}
        </div>

        {/* Live Deal Timer Pill on Discounted Items */}
        {discountPct && promoActive && countdown && !countdown.expired && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 group-hover:opacity-0 transition-opacity duration-200 pointer-events-none">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1C1917]/82 backdrop-blur-sm text-[#FAF8F5] text-[10px] font-mono tracking-tight">
              <Clock className="w-3 h-3 text-[#E6C9A8]" />
              <span>
                Ends {countdown.days}d:{countdown.hours}h:{countdown.minutes}m
              </span>
            </div>
          </div>
        )}

        {/* Quick View Pill on Hover */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          <div className="w-full py-2 px-3 rounded-full bg-[#FAF8F5]/95 backdrop-blur-md text-[#1C1917] text-[11px] font-semibold tracking-wide flex items-center justify-center gap-1.5 shadow-md border border-[#E7E0D8]">
            <Eye className="w-3.5 h-3.5 text-[#9A6B42]" />
            <span>Quick View &amp; Sizes</span>
          </div>
        </div>
      </div>

      {/* Editorial Product Meta */}
      <div className="pt-3.5 space-y-1">
        <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#9A6B42] font-medium">
          {product.category}
        </p>
        <h3 className="font-editorial text-lg sm:text-[19px] font-semibold text-[#1C1917] leading-snug group-hover:text-[#9A6B42] transition-colors line-clamp-2">
          {product.title}
        </h3>
        <div className="flex items-baseline gap-2 pt-0.5 flex-wrap">
          <span className="text-sm sm:text-[15px] font-semibold text-[#1C1917]">
            {formatINR(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <>
              <span className="text-xs text-[#1C1917]/45 line-through">
                {formatINR(product.compareAtPrice)}
              </span>
              {discountPct && (
                <span className="text-[11px] font-semibold text-[#9A6B42]">
                  ({discountPct}% off)
                </span>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
};
