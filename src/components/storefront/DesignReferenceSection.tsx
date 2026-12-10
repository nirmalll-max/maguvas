import React, { useMemo, useState } from 'react';
import { Clock, MessageCircle, Scissors, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { REFERENCE_CATEGORIES, ReferenceCategory } from '../../types';
import {
  buildOrderWhatsAppMessage,
  formatINR,
  openWhatsAppChat,
} from '../../utils/formatters';
import { BOUTIQUE_INFO } from '../../data/boutiqueInfo';
import { SmartImage } from '../common/SmartImage';

export const DesignReferenceSection: React.FC = () => {
  const { designReferences, recordEnquiryOrder } = useStore();
  const [selectedRefCat, setSelectedRefCat] = useState<ReferenceCategory | 'All'>('All');

  const filteredRefs = useMemo(() => {
    if (selectedRefCat === 'All') return designReferences;
    return designReferences.filter((r) => r.category === selectedRefCat);
  }, [designReferences, selectedRefCat]);

  const handleCustomizeOnWhatsApp = (refItem: (typeof designReferences)[number]) => {
    const loggedOrder = recordEnquiryOrder({
      itemTitle: refItem.title,
      productId: refItem.id,
      category: refItem.category,
      size: 'Custom Stitching (Send Measurements)',
      price: refItem.startingPrice,
      customNotes: `Reference Code: ${refItem.refCode} | Timeline: ${refItem.timeline}`,
      paymentStatus: 'Reference Design Enquiry',
      referenceCode: refItem.refCode,
    });

    const msg = buildOrderWhatsAppMessage(loggedOrder);
    openWhatsAppChat(BOUTIQUE_INFO.whatsappDigits, msg);
  };

  if (designReferences.length === 0) return null;

  return (
    <section
      id="design-references"
      className="py-14 sm:py-16 bg-[#F3EFEA]/75 border-b border-[#E7E0D8]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header + Filter Pills */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 mb-8 border-b border-[#E7E0D8]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-[#9A6B42] font-semibold">
              <Scissors className="w-3.5 h-3.5" />
              <span>Bespoke Stitching &amp; Custom Orders</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
              Design Reference Lookbook
            </h2>
            <p className="text-xs sm:text-sm text-[#1C1917]/68 mt-1 max-w-2xl">
              Looking for custom tailoring references? Browse our Maggam backs, designer frocks,
              long Anarkali gowns, and coordinated family combos—tap any Reference Code to
              customise on WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['All', ...REFERENCE_CATEGORIES] as const).map((cat) => {
              const active = selectedRefCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedRefCat(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#1C1917] text-[#FAF8F5] border-[#1C1917] shadow-xs'
                      : 'bg-[#FAF8F5] text-[#1C1917]/80 border-[#E7E0D8] hover:border-[#9A6B42] hover:text-[#9A6B42]'
                  }`}
                >
                  {cat === 'All' ? 'All References' : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reference Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredRefs.map((refItem) => (
            <article
              key={refItem.id}
              className="group rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] overflow-hidden flex flex-col justify-between hover:border-[#9A6B42]/70 hover:shadow-md transition-all duration-300"
            >
              <div>
                {/* Image */}
                <div className="relative aspect-[3/4] overflow-hidden bg-[#F3EFEA]">
                  <SmartImage
                    src={refItem.imageUrl}
                    alt={`${refItem.refCode} — ${refItem.title}`}
                    placeholderLabel={refItem.refCode}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#1C1917]/88 backdrop-blur-sm text-[#E6C9A8] font-mono text-[10px] font-semibold tracking-wider">
                      {refItem.refCode}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5]/92 text-[#1C1917] text-[10px] font-semibold">
                      {refItem.category}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-[#9A6B42] font-semibold">
                      <Clock className="w-3 h-3" />
                      {refItem.timeline}
                    </span>
                    <span className="font-semibold text-[#1C1917]">
                      From {formatINR(refItem.startingPrice)}
                    </span>
                  </div>

                  <h3 className="font-editorial text-xl font-semibold text-[#1C1917] leading-snug">
                    {refItem.title}
                  </h3>

                  <p className="text-xs text-[#1C1917]/72 leading-relaxed line-clamp-3">
                    <Sparkles className="w-3 h-3 text-[#9A6B42] inline mr-1 -mt-0.5" />
                    {refItem.craftNote}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0">
                <button
                  type="button"
                  onClick={() => handleCustomizeOnWhatsApp(refItem)}
                  className="w-full py-2.5 px-4 rounded-full bg-[#1C1917] text-[#FAF8F5] hover:bg-[#9A6B42] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Customize This Design on WhatsApp</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
