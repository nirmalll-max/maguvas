import React from 'react';
import { Award, ShieldCheck, Sparkles, Truck, X } from 'lucide-react';
import { BOUTIQUE_INFO } from '../../data/boutiqueInfo';

export type PolicyTopic = 'our_story' | 'shipping' | 'returns' | 'privacy';

interface PolicyModalProps {
  topic: PolicyTopic | null;
  onClose: () => void;
}

export const PolicyModal: React.FC<PolicyModalProps> = ({ topic, onClose }) => {
  if (!topic) return null;

  const contentMap: Record<
    PolicyTopic,
    { title: string; subtitle: string; icon: React.ReactNode; paragraphs: string[] }
  > = {
    our_story: {
      title: "Our Story — Maguva's Designing Hub",
      subtitle: 'Crafting Bespoke Ethnic Elegance Since 2012',
      icon: <Award className="w-5 h-5 text-[#9A6B42]" />,
      paragraphs: [
        "Founded in 2012 on 5th Cross Rd, Pipul Road in Vijayawada, Maguva's Designing Hub began with a singular vision: blending authentic South Indian bridal craftsmanship with effortless modern tailoring.",
        'Over 14+ years, our in-house atelier of master Maggam karigars and pattern cutters has dressed 4.8★-rated brides, mothers, and families across Andhra Pradesh, Telangana, Bengaluru, Chennai, and NRI celebrations worldwide.',
        'Every bridal blouse, Kanjeevaram drape, Mother & Baby matching set, and Seemantham gown is finished with breathable pure mulmul linings, concealed tailoring allowances, and guided WhatsApp Video-Call fittings.',
      ],
    },
    shipping: {
      title: 'Pan-India Shipping & Timelines',
      subtitle: 'Insured Delhivery & Speed Post Dispatch from Vijayawada',
      icon: <Truck className="w-5 h-5 text-[#9A6B42]" />,
      paragraphs: [
        'Ready-to-ship sarees and festive sets dispatch within 3–5 business days from our Vijayawada studio via insured Delhivery Express or BlueDart Air.',
        'Custom-stitched Maggam bridal blouses, Mother & Baby combos, and bespoke gowns require 6–10 artisan days depending on embroidery intricacy. Orders above ₹50,000 include GST-compliant E-Way Bill documentation.',
        'Remote Hill & Island pincodes (such as Srinagar 190001 and Port Blair 744101) support Prepaid UPI/Card checkout; Non-Serviceable Zones (NSZ) can be arranged directly via India Post Speed Post on WhatsApp (+91 93467 46514).',
      ],
    },
    returns: {
      title: 'Alterations, Fitting & Return Policy',
      subtitle: 'Bespoke Fit Guarantee',
      icon: <Sparkles className="w-5 h-5 text-[#9A6B42]" />,
      paragraphs: [
        'Every custom-stitched blouse and Anarkali carries generous 1.5–2 inch internal seam margins so minor adjustments can be made effortlessly.',
        'Ready-size garments are eligible for size exchange within 5 days of delivery if unworn with original tags intact. Custom Maggam work & made-to-measure pieces include complimentary studio alterations in Vijayawada or guided alteration credits.',
      ],
    },
    privacy: {
      title: 'Privacy, Security & Terms',
      subtitle: 'Razorpay & Patron Data Protection',
      icon: <ShieldCheck className="w-5 h-5 text-[#9A6B42]" />,
      paragraphs: [
        'Your name, +91 WhatsApp mobile number, Gmail address, and measurement notes are used strictly for bespoke garment tailoring, video-call scheduling, and automated WhatsApp order status updates.',
        'Online payments are processed through Razorpay’s encrypted UPI / Card gateway. We never sell or share patron contact data with third-party marketers.',
      ],
    },
  };

  const active = contentMap[topic];

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#1C1917]/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FAF8F5] rounded-2xl border border-[#E7E0D8] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#F3EFEA] border-b border-[#E7E0D8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {active.icon}
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#9A6B42] font-semibold">
                {active.subtitle}
              </p>
              <h3 className="font-editorial text-2xl font-semibold text-[#1C1917] leading-none">
                {active.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[#E7E0D8] flex items-center justify-center text-[#1C1917] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {active.paragraphs.map((p, i) => (
            <p key={i} className="text-xs sm:text-sm text-[#1C1917]/80 leading-relaxed">
              {p}
            </p>
          ))}

          <div className="pt-3 border-t border-[#E7E0D8] flex items-center justify-between text-[11px] text-[#1C1917]/65">
            <span>{BOUTIQUE_INFO.address}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
