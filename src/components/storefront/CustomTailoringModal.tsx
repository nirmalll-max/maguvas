import React, { useEffect, useState } from 'react';
import { Calendar, Scissors, Video, X } from 'lucide-react';
import { BOUTIQUE_INFO } from '../../data/boutiqueInfo';
import {
  buildOrderWhatsAppMessage,
  normalizeIndianPhone,
  openWhatsAppChat,
} from '../../utils/formatters';
import { useStore } from '../../context/StoreContext';
import { Order } from '../../types';
import { OrderConfirmedReceipt } from './OrderConfirmedReceipt';

interface CustomTailoringModalProps {
  open: boolean;
  onClose: () => void;
}

const OCCASION_TYPES = [
  'Bridal Maggam Work Blouse',
  'Designer Saree + Custom Blouse',
  'Mother & Baby Matching Combo',
  'Maternity / Seemantham Custom Outfit',
  'Festive Suit Set / Anarkali',
];

const TIME_SLOTS = ['10:30 AM', '12:00 PM', '3:00 PM', '5:00 PM', '6:30 PM'];

export const CustomTailoringModal: React.FC<CustomTailoringModalProps> = ({
  open,
  onClose,
}) => {
  const { bookVideoCallConsultation, currentUser } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    setName((prev) => prev || currentUser.fullName);
    setPhone((prev) => prev || currentUser.phone);
  }, [currentUser, open]);
  const [outfitType, setOutfitType] = useState(OCCASION_TYPES[0]);
  const [mode, setMode] = useState<'Video Call Consultation' | 'Boutique Visit (Vijayawada)'>(
    'Video Call Consultation'
  );
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[1]);
  const [notes, setNotes] = useState('');
  const [bookedOrder, setBookedOrder] = useState<Order | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const slotText = preferredDate ? `${preferredDate} • ${preferredTime}` : `Next Slot • ${preferredTime}`;
    const norm = normalizeIndianPhone(phone);
    const created = bookVideoCallConsultation({
      customerName: name || 'Guest',
      whatsappNumber: norm.valid ? norm.clean10 : phone || 'Not provided',
      customerEmail: currentUser?.email,
      outfitType,
      consultationMode: mode,
      videoCallSlot: slotText,
      notes,
    });

    openWhatsAppChat(BOUTIQUE_INFO.whatsappDigits, buildOrderWhatsAppMessage(created));
    setBookedOrder(created);
  };

  const handleClose = () => {
    setBookedOrder(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg bg-[#FAF8F5] rounded-2xl border border-[#E7E0D8] shadow-2xl overflow-hidden animate-modal-in max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#F3EFEA] border-b border-[#E7E0D8] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#9A6B42]/15 text-[#9A6B42] flex items-center justify-center">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#9A6B42] font-semibold">
                Bespoke Atelier Booking
              </p>
              <h3 className="font-editorial text-2xl font-semibold text-[#1C1917] leading-none">
                Book Custom Tailoring
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full hover:bg-[#E7E0D8] flex items-center justify-center text-[#1C1917] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto warm-scrollbar">
          {bookedOrder ? (
            <OrderConfirmedReceipt
              order={bookedOrder}
              onContinue={handleClose}
              continueLabel="Done"
            />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#1C1917] mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Lakshmi Narayana"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1C1917] mb-1">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98480 XXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  What are we crafting for you?
                </label>
                <select
                  value={outfitType}
                  onChange={(e) => setOutfitType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                >
                  {OCCASION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1.5">
                  Consultation Mode
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    ['Video Call Consultation', 'Boutique Visit (Vijayawada)'] as const
                  ).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setMode(option)}
                      className={`p-2.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        mode === option
                          ? 'bg-[#1C1917] text-[#FAF8F5] border-[#1C1917]'
                          : 'bg-[#F3EFEA] text-[#1C1917] border-[#E7E0D8] hover:border-[#9A6B42]'
                      }`}
                    >
                      {option.includes('Video') ? (
                        <Video className="w-3.5 h-3.5" />
                      ) : (
                        <Calendar className="w-3.5 h-3.5" />
                      )}
                      <span className="truncate">{option}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#1C1917] mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1C1917] mb-1">
                    Preferred Time Slot
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1">
                  Fabric / Motif Ideas (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share your saree colour, bridal motif preference, or budget range..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-full bg-[#1C1917] text-[#FAF8F5] text-sm font-semibold hover:bg-[#9A6B42] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Video className="w-4 h-4" />
                <span>Confirm Booking &amp; Send on WhatsApp</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
