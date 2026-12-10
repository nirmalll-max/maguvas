import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Film,
  Image as ImageIcon,
  Instagram,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { compressImageFile } from '../../utils/formatters';

export const ReelsManagerTab: React.FC = () => {
  const { instagramReels, products, addReel, deleteReel, moveReel, showToast } = useStore();

  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [linkedProductId, setLinkedProductId] = useState(products[0]?.id || '');
  const [viewsLabel, setViewsLabel] = useState('12.4K');
  const [uploading, setUploading] = useState(false);

  const handleMediaFile = async (file: File) => {
    setUploading(true);
    try {
      if (file.type.startsWith('video/')) {
        // Note: large .mp4 files cannot fit in localStorage as data URLs; create an object URL for live demo
        if (file.size > 400 * 1024) {
          const objectUrl = URL.createObjectURL(file);
          setMediaUrl(objectUrl);
          setMediaType('video');
          showToast('Video loaded for live session! (Tip: use a hosted .mp4 URL for persistence)');
        } else {
          const reader = new FileReader();
          reader.onload = () => {
            setMediaUrl(reader.result as string);
            setMediaType('video');
          };
          reader.readAsDataURL(file);
        }
      } else if (file.type.startsWith('image/')) {
        const compressed = await compressImageFile(file, 720, 1280, 220 * 1024);
        setMediaUrl(compressed);
        setMediaType('image');
        showToast('Vertical 9:16 photo compressed & ready');
      }
    } catch {
      showToast('Failed to load media file');
    } finally {
      setUploading(false);
    }
  };

  const handleAddSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !mediaUrl.trim()) {
      showToast('Please add a Reel title and upload or paste media');
      return;
    }

    addReel({
      title: title.trim(),
      caption: caption.trim() || 'Handcrafted bespoke couture from Maguva’s Designing Hub.',
      mediaUrl: mediaUrl.trim(),
      mediaType,
      linkedProductId: linkedProductId || products[0]?.id || '',
      viewsLabel: viewsLabel.trim() || 'New',
    });

    setTitle('');
    setCaption('');
    setMediaUrl('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left: Add New Reel / Slide Form */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleAddSlide}
          className="p-6 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-4 sticky top-24"
        >
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
            <Instagram className="w-4 h-4" />
            <span>Add Carousel Slide (9:16)</span>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8]">
            <button
              type="button"
              onClick={() => setMediaType('image')}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                mediaType === 'image' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#1C1917]/70'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Vertical Photo</span>
            </button>
            <button
              type="button"
              onClick={() => setMediaType('video')}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                mediaType === 'video' ? 'bg-[#1C1917] text-[#FAF8F5]' : 'text-[#1C1917]/70'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>.MP4 Reel Video</span>
            </button>
          </div>

          <div>
            <input
              type="file"
              accept={mediaType === 'video' ? 'video/mp4,video/*' : 'image/*'}
              id="reel-upload-input"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleMediaFile(file);
              }}
            />
            <label
              htmlFor="reel-upload-input"
              className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border-2 border-dashed border-[#D6CBC0] bg-[#FAF8F5]/80 hover:border-[#9A6B42] cursor-pointer text-center"
            >
              <Upload className="w-4 h-4 text-[#9A6B42]" />
              <span className="text-xs font-semibold text-[#1C1917]">
                {uploading
                  ? 'Preparing media...'
                  : mediaType === 'video'
                  ? 'Upload .MP4 Video File'
                  : 'Upload Vertical 9:16 Image'}
              </span>
              <span className="text-[10px] text-[#1C1917]/60">
                Or paste a direct media URL below
              </span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Media URL *
            </label>
            <input
              type="text"
              required
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder={
                mediaType === 'video'
                  ? 'https://.../reel.mp4'
                  : '/images/maggam-blouse-detail.jpg or https://...'
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Reel Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Gold Zardosi Bridal Sleeve Reveal"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Reel Caption
            </label>
            <textarea
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Share the story behind this bridal or festive piece..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Link &ldquo;Shop This Design&rdquo;
              </label>
              <select
                value={linkedProductId}
                onChange={(e) => setLinkedProductId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">
                Views Badge
              </label>
              <input
                type="text"
                value={viewsLabel}
                onChange={(e) => setViewsLabel(e.target.value)}
                placeholder="24.5K"
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold hover:bg-[#9A6B42] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add to Instagram Carousel</span>
          </button>
        </form>
      </div>

      {/* Right: Existing Slides List with Reorder Up/Down & Delete */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
            Active Carousel Slides ({instagramReels.length})
          </h3>
          <span className="text-xs text-[#1C1917]/60">
            Reordering updates the storefront immediately
          </span>
        </div>

        {instagramReels.map((reel, idx) => {
          const linked = products.find((p) => p.id === reel.linkedProductId);
          return (
            <div
              key={reel.id}
              className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8]"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-14 aspect-[9/16] rounded-xl overflow-hidden bg-[#1C1917] shrink-0 border border-[#E7E0D8]">
                  {reel.mediaType === 'video' ? (
                    <video
                      src={reel.mediaUrl}
                      muted
                      loop
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={reel.mediaUrl}
                      alt={reel.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F3EFEA] text-[#9A6B42] font-semibold border border-[#E7E0D8]">
                      Slide #{idx + 1} • {reel.mediaType === 'video' ? 'MP4 Video' : 'Photo'}
                    </span>
                    {reel.viewsLabel && (
                      <span className="text-[11px] text-[#1C1917]/60">{reel.viewsLabel} views</span>
                    )}
                  </div>
                  <h4 className="font-editorial text-lg font-semibold text-[#1C1917] truncate">
                    {reel.title}
                  </h4>
                  <p className="text-xs text-[#1C1917]/65 line-clamp-1">{reel.caption}</p>
                  {linked && (
                    <p className="text-[11px] text-[#9A6B42] font-medium truncate">
                      Linked Product: {linked.title}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveReel(reel.id, 'up')}
                  className="p-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-[#1C1917] hover:border-[#9A6B42] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  title="Move Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === instagramReels.length - 1}
                  onClick={() => moveReel(reel.id, 'down')}
                  className="p-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-[#1C1917] hover:border-[#9A6B42] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteReel(reel.id)}
                  className="p-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-[#1C1917]/65 hover:text-red-700 hover:border-red-300 cursor-pointer"
                  title="Delete Slide"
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
