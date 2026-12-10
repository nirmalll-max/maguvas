import React from 'react';
import { Heart, MapPin, ShoppingBag, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types';
import { formatINR } from '../../utils/formatters';
import { SmartImage } from '../common/SmartImage';

interface ClientDiariesSectionProps {
  onSelectProduct: (product: Product) => void;
}

export const ClientDiariesSection: React.FC<ClientDiariesSectionProps> = ({
  onSelectProduct,
}) => {
  const { clientDiaries, products } = useStore();

  if (clientDiaries.length === 0) return null;

  return (
    <section id="client-diaries" className="py-14 sm:py-16 bg-[#FAF8F5] border-b border-[#E7E0D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-9 border-b border-[#E7E0D8]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[#9A6B42] font-semibold">
              <Heart className="w-3.5 h-3.5" />
              <span>Real Brides &amp; Happy Families</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
              Client Diaries
            </h2>
            <p className="text-xs sm:text-sm text-[#1C1917]/65 mt-1">
              From Vijayawada mandapams to Dallas sangeets — stories of heirloom craft worn by our
              patrons.
            </p>
          </div>
          <span className="text-xs font-medium text-[#9A6B42]">
            {clientDiaries.length} Featured Stories
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {clientDiaries.map((diary) => {
            const linkedProduct = products.find((p) => p.id === diary.linkedProductId);
            return (
              <article
                key={diary.id}
                className="group rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:border-[#9A6B42]/60 transition-all duration-300 shadow-xs"
              >
                {/* Photo */}
                <div className="sm:col-span-5 relative aspect-[3/4] sm:aspect-auto min-h-[260px] overflow-hidden bg-[#1C1917]">
                  <SmartImage
                    src={diary.photoUrl}
                    alt={`${diary.clientName} — ${diary.occasion}`}
                    placeholderLabel={diary.occasion}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF8F5]/92 backdrop-blur-sm text-[#1C1917] text-[10px] font-semibold">
                    <MapPin className="w-3 h-3 text-[#9A6B42]" />
                    <span>{diary.city}</span>
                  </div>
                </div>

                {/* Editorial Story */}
                <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
                        <Sparkles className="w-3 h-3" />
                        {diary.occasion}
                      </span>
                    </div>

                    <h3 className="font-editorial text-2xl font-semibold text-[#1C1917] leading-tight">
                      {diary.clientName}
                    </h3>

                    <blockquote className="font-editorial italic text-lg text-[#1C1917]/90 leading-snug border-l-2 border-[#9A6B42] pl-3">
                      {diary.quote}
                    </blockquote>

                    <p className="text-xs text-[#1C1917]/72 leading-relaxed">{diary.story}</p>
                  </div>

                  {linkedProduct && (
                    <button
                      type="button"
                      onClick={() => onSelectProduct(linkedProduct)}
                      className="w-full p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] hover:border-[#9A6B42] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer group/btn"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={linkedProduct.primaryImage}
                          alt={linkedProduct.title}
                          loading="lazy"
                          className="w-10 h-12 object-cover rounded-lg shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-wider text-[#9A6B42] font-semibold">
                            Outfit Worn
                          </p>
                          <p className="text-xs font-semibold text-[#1C1917] truncate group-hover/btn:text-[#9A6B42]">
                            {linkedProduct.title}
                          </p>
                          <p className="text-[11px] text-[#1C1917]/65">
                            {formatINR(linkedProduct.price)}
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1.5 rounded-full bg-[#1C1917] text-[#FAF8F5] group-hover/btn:bg-[#9A6B42] text-[10px] font-semibold inline-flex items-center gap-1 shrink-0 transition-colors">
                        <ShoppingBag className="w-3 h-3" />
                        <span>View</span>
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
