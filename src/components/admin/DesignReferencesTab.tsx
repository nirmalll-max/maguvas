import React, { useMemo, useState } from 'react';
import { Clock, Edit3, ImagePlus, Plus, Scissors, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  DesignReference,
  REFERENCE_CATEGORIES,
  ReferenceCategory,
} from '../../types';
import { compressImageFile, formatINR } from '../../utils/formatters';

export const DesignReferencesTab: React.FC = () => {
  const { designReferences, addReference, updateReference, deleteReference, showToast } =
    useStore();

  const [filterCat, setFilterCat] = useState<ReferenceCategory | 'All'>('All');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [refCode, setRefCode] = useState('REF-MAG-120');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ReferenceCategory>('Maggam Designs');
  const [timeline, setTimeline] = useState('7–10 Days Custom Order');
  const [startingPrice, setStartingPrice] = useState('8500');
  const [craftNote, setCraftNote] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/maggam-blouse-detail.jpg');
  const [uploading, setUploading] = useState(false);

  const filteredRefs = useMemo(() => {
    if (filterCat === 'All') return designReferences;
    return designReferences.filter((r) => r.category === filterCat);
  }, [designReferences, filterCat]);

  const resetForm = () => {
    setEditingId(null);
    setRefCode(`REF-${Math.floor(100 + Math.random() * 899)}`);
    setTitle('');
    setCategory('Maggam Designs');
    setTimeline('7–10 Days Custom Order');
    setStartingPrice('8500');
    setCraftNote('');
    setImageUrl('/images/maggam-blouse-detail.jpg');
  };

  const handleEditClick = (refItem: DesignReference) => {
    setEditingId(refItem.id);
    setRefCode(refItem.refCode);
    setTitle(refItem.title);
    setCategory(refItem.category);
    setTimeline(refItem.timeline);
    setStartingPrice(String(refItem.startingPrice));
    setCraftNote(refItem.craftNote);
    setImageUrl(refItem.imageUrl);
  };

  const handleImageUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const compressed = await compressImageFile(file, 900, 1200, 220 * 1024);
      setImageUrl(compressed);
      showToast('Reference image compressed & ready');
    } catch {
      showToast('Could not process image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !refCode.trim()) {
      showToast('Please enter Reference Code and Title');
      return;
    }

    const payload = {
      refCode: refCode.trim().toUpperCase(),
      title: title.trim(),
      category,
      timeline: timeline.trim() || '7–10 Days Custom Order',
      startingPrice: Number(startingPrice) || 5000,
      craftNote:
        craftNote.trim() || 'Customised to your measurements & colour palette in Vijayawada.',
      imageUrl: imageUrl.trim() || '/images/maggam-blouse-detail.jpg',
    };

    if (editingId) {
      updateReference(editingId, payload);
    } else {
      addReference(payload);
    }
    resetForm();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left: Add / Edit Reference Form */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSubmit}
          className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-4 sticky top-24"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
              <Scissors className="w-4 h-4" />
              <span>{editingId ? 'Edit Design Reference' : 'Add Reference Design'}</span>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-[#9A6B42] underline cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <img
              src={imageUrl}
              alt="Reference preview"
              className="w-16 h-20 object-cover rounded-xl border border-[#E7E0D8] shrink-0"
            />
            <div className="flex-1 space-y-2">
              <input
                type="file"
                accept="image/*"
                id="ref-img-upload"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                }}
              />
              <label
                htmlFor="ref-img-upload"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] hover:border-[#9A6B42] text-xs font-semibold cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5 text-[#9A6B42]" />
                <span>{uploading ? 'Compressing...' : 'Upload Reference Photo'}</span>
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Or paste image URL..."
                className="w-full px-3 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] text-[11px] focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Reference Code *
              </label>
              <input
                type="text"
                required
                value={refCode}
                onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                placeholder="REF-MAG-104"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs font-mono uppercase focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ReferenceCategory)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              >
                {REFERENCE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Design Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Bridal Temple Arch & Lotus Zardosi Back"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Stitching Timeline
              </label>
              <input
                type="text"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                placeholder="7–10 Days Custom Order"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Starting Price (₹)
              </label>
              <input
                type="number"
                min="500"
                value={startingPrice}
                onChange={(e) => setStartingPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Craft History / Detail Note
            </label>
            <textarea
              rows={3}
              value={craftNote}
              onChange={(e) => setCraftNote(e.target.value)}
              placeholder="Explain the Maggam stitch, fabric lining, or family combo customization options..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold hover:bg-[#9A6B42] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Save Reference Update' : 'Add to Reference Lookbook'}</span>
          </button>
        </form>
      </div>

      {/* Right: Filterable Reference List */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
            Reference Lookbook ({filteredRefs.length})
          </h3>

          <div className="flex flex-wrap gap-1.5">
            {(['All', ...REFERENCE_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                  filterCat === cat
                    ? 'bg-[#1C1917] text-[#FAF8F5] border-[#1C1917]'
                    : 'bg-[#F3EFEA] text-[#1C1917] border-[#E7E0D8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredRefs.map((refItem) => (
            <div
              key={refItem.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8]"
            >
              <div className="flex items-center gap-4 min-w-0">
                <img
                  src={refItem.imageUrl}
                  alt={refItem.title}
                  className="w-16 h-20 object-cover rounded-xl border border-[#E7E0D8] shrink-0"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full bg-[#1C1917] text-[#E6C9A8] font-mono text-[10px] font-semibold">
                      {refItem.refCode}
                    </span>
                    <span className="text-[11px] font-semibold text-[#9A6B42]">
                      {refItem.category}
                    </span>
                  </div>
                  <h4 className="font-editorial text-xl font-semibold text-[#1C1917] truncate">
                    {refItem.title}
                  </h4>
                  <p className="text-xs text-[#1C1917]/65 line-clamp-1">{refItem.craftNote}</p>
                  <p className="text-xs font-semibold text-[#1C1917] inline-flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[#9A6B42]">
                      <Clock className="w-3 h-3" />
                      {refItem.timeline}
                    </span>
                    <span>•</span>
                    <span>From {formatINR(refItem.startingPrice)}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 justify-end">
                <button
                  type="button"
                  onClick={() => handleEditClick(refItem)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-xs font-medium hover:border-[#9A6B42] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteReference(refItem.id)}
                  className="p-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-[#1C1917]/65 hover:text-red-700 hover:border-red-300 cursor-pointer"
                  title="Delete Reference"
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
