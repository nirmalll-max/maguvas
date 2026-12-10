import React, { useState } from 'react';
import { Banknote, Plus, Save, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CodMode } from '../../types';
import { formatINR } from '../../utils/formatters';

export const CouponsAndCodTab: React.FC = () => {
  const {
    coupons,
    codSettings,
    addCoupon,
    toggleCouponActive,
    deleteCoupon,
    updateCodSettings,
    showToast,
  } = useStore();

  // Coupon form state
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'flat'>('percent');
  const [value, setValue] = useState('15');
  const [minCartValue, setMinCartValue] = useState('0');
  const [description, setDescription] = useState('');

  // COD settings local state
  const [codMode, setCodMode] = useState<CodMode>(codSettings.mode);
  const [partialToken, setPartialToken] = useState(String(codSettings.partialTokenAmount));
  const [codFee, setCodFee] = useState(String(codSettings.codHandlingFee));

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || Number(value) <= 0) {
      showToast('Enter a valid coupon code and discount value');
      return;
    }
    addCoupon({
      code: code.trim().toUpperCase(),
      discountType,
      value: Number(value),
      minCartValue: Math.max(0, Number(minCartValue) || 0),
      active: true,
      description: description.trim() || undefined,
    });
    setCode('');
    setDescription('');
  };

  const handleSaveCod = (e: React.FormEvent) => {
    e.preventDefault();
    updateCodSettings({
      mode: codMode,
      partialTokenAmount: Math.max(50, Number(partialToken) || 250),
      codHandlingFee: Math.max(0, Number(codFee) || 0),
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left: Smart COD Settings */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSaveCod}
          className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-5"
        >
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
            <Banknote className="w-4 h-4" />
            <span>Smart Cash on Delivery (COD) Rules</span>
          </div>

          <div className="space-y-2.5">
            {(
              [
                {
                  id: 'partial_cod',
                  title: 'Partial COD (Token Advance + Balance on Delivery)',
                  desc: 'Reduces RTO — customer pays ₹250 UPI token via Razorpay and balance at doorstep.',
                },
                {
                  id: 'full_cod',
                  title: 'Full COD Allowed',
                  desc: 'Allow full Cash on Delivery orders confirmed via WhatsApp.',
                },
                {
                  id: 'prepaid_only',
                  title: 'Prepaid Only (UPI / Cards)',
                  desc: 'Disable COD at checkout for made-to-order bridal & Maggam garments.',
                },
              ] as const
            ).map((opt) => (
              <label
                key={opt.id}
                className={`block p-3.5 rounded-xl border cursor-pointer transition-all ${
                  codMode === opt.id
                    ? 'bg-[#FAF8F5] border-[#9A6B42] shadow-xs'
                    : 'bg-[#FAF8F5]/60 border-[#E7E0D8] hover:border-[#9A6B42]/50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="codMode"
                    checked={codMode === opt.id}
                    onChange={() => setCodMode(opt.id)}
                    className="mt-1 accent-[#9A6B42] cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#1C1917]">{opt.title}</p>
                    <p className="text-[11px] text-[#1C1917]/65 mt-0.5">{opt.desc}</p>
                  </div>
                </div>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Partial Token Advance (₹)
              </label>
              <input
                type="number"
                min="50"
                value={partialToken}
                onChange={(e) => setPartialToken(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                COD Handling Fee (₹)
              </label>
              <input
                type="number"
                min="0"
                value={codFee}
                onChange={(e) => setCodFee(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold hover:bg-[#9A6B42] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save COD Rules</span>
          </button>
        </form>
      </div>

      {/* Right: Multi-Coupon Engine */}
      <div className="lg:col-span-7 space-y-5">
        <form
          onSubmit={handleAddCoupon}
          className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-4"
        >
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
            <Tag className="w-4 h-4" />
            <span>Create Boutique Coupon Code</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                Coupon Code *
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g., BRIDAL1500"
                className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs uppercase font-semibold focus:outline-none focus:border-[#9A6B42]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                Type
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'percent' | 'flat')}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              >
                <option value="percent">% Off</option>
                <option value="flat">Flat ₹ Off</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                {discountType === 'percent' ? 'Percent (%)' : 'Amount (₹)'}
              </label>
              <input
                type="number"
                min="1"
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                Min Cart Value (₹)
              </label>
              <input
                type="number"
                min="0"
                value={minCartValue}
                onChange={(e) => setMinCartValue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-[#1C1917] mb-1">
                Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Muhurtham Saree & Maggam offer"
                className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs font-semibold hover:bg-[#9A6B42] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Coupon</span>
          </button>
        </form>

        {/* Active / Expired Coupons List */}
        <div className="space-y-2.5">
          <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
            Coupons ({coupons.length})
          </h3>
          {coupons.map((c) => (
            <div
              key={c.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8]"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1C1917] text-[#E6C9A8] font-mono text-xs font-semibold">
                    {c.code}
                  </span>
                  <span className="text-xs font-semibold text-[#9A6B42]">
                    {c.discountType === 'percent' ? `${c.value}% OFF` : `${formatINR(c.value)} OFF`}
                  </span>
                  {c.minCartValue > 0 && (
                    <span className="text-[11px] text-[#1C1917]/60">
                      • Min {formatINR(c.minCartValue)}
                    </span>
                  )}
                </div>
                {c.description && <p className="text-xs text-[#1C1917]/70">{c.description}</p>}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleCouponActive(c.id)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                    c.active
                      ? 'bg-emerald-950/10 text-emerald-900 border-emerald-800/25'
                      : 'bg-amber-950/10 text-amber-900 border-amber-800/25'
                  }`}
                >
                  {c.active ? 'Active' : 'Expired'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteCoupon(c.id)}
                  className="p-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-[#1C1917]/65 hover:text-red-700 cursor-pointer"
                  title="Delete Coupon"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
