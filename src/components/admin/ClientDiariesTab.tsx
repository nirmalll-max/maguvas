import React, { useState } from 'react';
import { Edit3, Heart, ImagePlus, MapPin, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ClientDiary } from '../../types';
import { compressImageFile } from '../../utils/formatters';

export const ClientDiariesTab: React.FC = () => {
  const { clientDiaries, products, addClientDiary, updateClientDiary, deleteClientDiary, showToast } =
    useStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientName, setClientName] = useState('');
  const [city, setCity] = useState('Vijayawada');
  const [occasion, setOccasion] = useState('Bridal Muhurtham');
  const [quote, setQuote] = useState('');
  const [story, setStory] = useState('');
  const [photoUrl, setPhotoUrl] = useState('/images/hero-editorial.jpg');
  const [linkedProductId, setLinkedProductId] = useState(products[0]?.id || '');
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setClientName('');
    setCity('Vijayawada');
    setOccasion('Bridal Muhurtham');
    setQuote('');
    setStory('');
    setPhotoUrl('/images/hero-editorial.jpg');
    setLinkedProductId(products[0]?.id || '');
  };

  const handleEditClick = (diary: ClientDiary) => {
    setEditingId(diary.id);
    setClientName(diary.clientName);
    setCity(diary.city);
    setOccasion(diary.occasion);
    setQuote(diary.quote);
    setStory(diary.story);
    setPhotoUrl(diary.photoUrl);
    setLinkedProductId(diary.linkedProductId);
  };

  const handlePhotoUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const compressed = await compressImageFile(file, 900, 1200, 220 * 1024);
      setPhotoUrl(compressed);
      showToast('Client photo compressed & ready');
    } catch {
      showToast('Failed to process photo');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !quote.trim()) {
      showToast('Please enter client name and quote');
      return;
    }

    const payload = {
      clientName: clientName.trim(),
      city: city.trim() || 'Vijayawada',
      occasion: occasion.trim() || 'Festive Celebration',
      quote: quote.trim(),
      story: story.trim() || 'Custom-tailored in our Vijayawada atelier.',
      photoUrl: photoUrl.trim() || '/images/hero-editorial.jpg',
      linkedProductId: linkedProductId || products[0]?.id || '',
    };

    if (editingId) {
      updateClientDiary(editingId, payload);
    } else {
      addClientDiary(payload);
    }
    resetForm();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Form */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSubmit}
          className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-4 sticky top-24"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
              <Heart className="w-4 h-4" />
              <span>{editingId ? 'Edit Client Diary' : 'Add Client Diary'}</span>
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
              src={photoUrl}
              alt="Client preview"
              className="w-16 h-20 object-cover rounded-xl border border-[#E7E0D8] shrink-0"
            />
            <div className="flex-1 space-y-2">
              <input
                type="file"
                accept="image/*"
                id="diary-photo-upload"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handlePhotoUpload(file);
                }}
              />
              <label
                htmlFor="diary-photo-upload"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] hover:border-[#9A6B42] text-xs font-semibold cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5 text-[#9A6B42]" />
                <span>{uploading ? 'Compressing...' : 'Upload Client Photo'}</span>
              </label>
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="Or paste image URL..."
                className="w-full px-3 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] text-[11px] focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Client Name(s) *
            </label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g., Harika & Siddharth"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Vijayawada / Dallas, USA"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Occasion</label>
              <input
                type="text"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                placeholder="Bridal Muhurtham"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Client Quote *
            </label>
            <textarea
              rows={2}
              required
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="“The fitting on the very first trial was pure magic...”"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Atelier Backstory
            </label>
            <textarea
              rows={2}
              value={story}
              onChange={(e) => setStory(e.target.value)}
              placeholder="Describe the customisation journey, video calls, or weave..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Tag Outfit Worn
            </label>
            <select
              value={linkedProductId}
              onChange={(e) => setLinkedProductId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold hover:bg-[#9A6B42] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Save Client Diary' : 'Publish Client Diary'}</span>
          </button>
        </form>
      </div>

      {/* Existing Diaries */}
      <div className="lg:col-span-7 space-y-3">
        <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
          Published Client Diaries ({clientDiaries.length})
        </h3>

        {clientDiaries.map((diary) => {
          const linked = products.find((p) => p.id === diary.linkedProductId);
          return (
            <div
              key={diary.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8]"
            >
              <div className="flex items-start gap-4 min-w-0">
                <img
                  src={diary.photoUrl}
                  alt={diary.clientName}
                  className="w-16 h-20 object-cover rounded-xl border border-[#E7E0D8] shrink-0"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap text-[11px]">
                    <span className="text-[#9A6B42] font-semibold uppercase tracking-wider">
                      {diary.occasion}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#1C1917]/65">
                      <MapPin className="w-3 h-3" />
                      {diary.city}
                    </span>
                  </div>
                  <h4 className="font-editorial text-xl font-semibold text-[#1C1917]">
                    {diary.clientName}
                  </h4>
                  <p className="text-xs italic text-[#1C1917]/80 line-clamp-2">{diary.quote}</p>
                  {linked && (
                    <p className="text-[11px] text-[#9A6B42] font-medium truncate">
                      Tagged Outfit: {linked.title}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 justify-end">
                <button
                  type="button"
                  onClick={() => handleEditClick(diary)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-xs font-medium hover:border-[#9A6B42] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteClientDiary(diary.id)}
                  className="p-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-[#1C1917]/65 hover:text-red-700 hover:border-red-300 cursor-pointer"
                  title="Delete Client Diary"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
