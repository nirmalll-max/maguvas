import React, { useState } from 'react';
import { Ruler, X } from 'lucide-react';

interface SizeChartModalProps {
  open: boolean;
  onClose: () => void;
}

const SIZE_ROWS = [
  { size: 'XS', bustIn: '32', waistIn: '26', hipIn: '35', shoulderIn: '13.5' },
  { size: 'S', bustIn: '34', waistIn: '28', hipIn: '37', shoulderIn: '14' },
  { size: 'M', bustIn: '36', waistIn: '30', hipIn: '39', shoulderIn: '14.5' },
  { size: 'L', bustIn: '38', waistIn: '32', hipIn: '41', shoulderIn: '15' },
  { size: 'XL', bustIn: '40', waistIn: '34', hipIn: '43', shoulderIn: '15.5' },
  { size: 'XXL', bustIn: '42', waistIn: '36', hipIn: '45', shoulderIn: '16' },
];

function toCm(val: string): string {
  const num = parseFloat(val);
  return (num * 2.54).toFixed(1);
}

export const SizeChartModal: React.FC<SizeChartModalProps> = ({ open, onClose }) => {
  const [unit, setUnit] = useState<'in' | 'cm'>('in');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#1C1917]/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FAF8F5] rounded-2xl border border-[#E7E0D8] shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#F3EFEA] border-b border-[#E7E0D8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Ruler className="w-4 h-4 text-[#9A6B42]" />
            <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
              Indian Boutique Size Guide
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[#E7E0D8] flex items-center justify-center text-[#1C1917] cursor-pointer"
            aria-label="Close Size Chart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-[#1C1917]/70">
              Standard Indian garment measurements (body fit + 1.5&quot; ease margin kept inside).
            </p>
            <div className="inline-flex rounded-full bg-[#F3EFEA] p-1 border border-[#E7E0D8] shrink-0">
              <button
                type="button"
                onClick={() => setUnit('in')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  unit === 'in' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#1C1917]/70'
                }`}
              >
                Inches
              </button>
              <button
                type="button"
                onClick={() => setUnit('cm')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  unit === 'cm' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#1C1917]/70'
                }`}
              >
                CM
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E7E0D8]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#F3EFEA] text-[#1C1917] font-semibold">
                <tr>
                  <th className="py-3 px-4">Size</th>
                  <th className="py-3 px-4">Bust ({unit})</th>
                  <th className="py-3 px-4">Waist ({unit})</th>
                  <th className="py-3 px-4">Hip ({unit})</th>
                  <th className="py-3 px-4">Shoulder ({unit})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E0D8]">
                {SIZE_ROWS.map((row) => (
                  <tr key={row.size} className="hover:bg-[#F3EFEA]/50">
                    <td className="py-2.5 px-4 font-semibold text-[#9A6B42]">{row.size}</td>
                    <td className="py-2.5 px-4">
                      {unit === 'in' ? row.bustIn : toCm(row.bustIn)}
                    </td>
                    <td className="py-2.5 px-4">
                      {unit === 'in' ? row.waistIn : toCm(row.waistIn)}
                    </td>
                    <td className="py-2.5 px-4">
                      {unit === 'in' ? row.hipIn : toCm(row.hipIn)}
                    </td>
                    <td className="py-2.5 px-4">
                      {unit === 'in' ? row.shoulderIn : toCm(row.shoulderIn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 rounded-xl bg-[#F3EFEA] border border-[#9A6B42]/30 text-xs text-[#1C1917]/80 space-y-1">
            <p className="font-semibold text-[#1C1917]">
              Bespoke Fit Promise — Maguva&apos;s Atelier
            </p>
            <p>
              Unsure between sizes or need bridal blouse sleeve-length / neck-depth customisation?
              Choose <strong>Custom Stitching (Send Measurements)</strong> and our master tailor
              will verify your fit over WhatsApp or video call.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
