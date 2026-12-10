import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  ImagePlus,
  RotateCcw,
  Sliders,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import {
  Category,
  ImageTransform,
  Product,
  STANDARD_SIZES,
  SizeOption,
} from '../../types';
import { buildImageStyle, compressImageFile, formatINR } from '../../utils/formatters';
import { useStore } from '../../context/StoreContext';

interface ProductEditorModalProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (data: Omit<Product, 'id' | 'createdAt'>, existingId?: string) => void;
}

const DEFAULT_TRANSFORM: ImageTransform = {
  zoom: 1,
  offsetY: 0,
  brightness: 100,
  warmth: 0,
};

export const ProductEditorModal: React.FC<ProductEditorModalProps> = ({
  open,
  editingProduct,
  onClose,
  onSave,
}) => {
  const { categories } = useStore();
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('9500');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [category, setCategory] = useState<Category>(categories[0]?.name || 'Three-Piece Sets');
  const [fabricAndHandwork, setFabricAndHandwork] = useState('');
  const [description, setDescription] = useState('');
  const [craftOrigin, setCraftOrigin] = useState('');
  const [artisanHours, setArtisanHours] = useState('');
  const [stylingNote, setStylingNote] = useState('');
  const [badge, setBadge] = useState('');
  const [deliveryEstimate, setDeliveryEstimate] = useState('Made to order in 7 days');
  const [inStock, setInStock] = useState(true);
  const [sizes, setSizes] = useState<SizeOption[]>([
    'S',
    'M',
    'L',
    'XL',
    'Custom Stitching (Send Measurements)',
  ]);
  const [sizeStock, setSizeStock] = useState<Partial<Record<SizeOption, number>>>({
    S: 3,
    M: 5,
    L: 4,
    XL: 3,
    'Custom Stitching (Send Measurements)': 10,
  });

  const [primaryImage, setPrimaryImage] = useState('/images/maggam-blouse-1.jpg');
  const [hoverImage, setHoverImage] = useState('/images/maggam-blouse-detail.jpg');
  const [primaryTransform, setPrimaryTransform] = useState<ImageTransform>(DEFAULT_TRANSFORM);
  const [hoverTransform, setHoverTransform] = useState<ImageTransform>(DEFAULT_TRANSFORM);

  const [activeSlot, setActiveSlot] = useState<'primary' | 'hover'>('primary');
  const [previewMode, setPreviewMode] = useState<'primary' | 'hover'>('primary');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setTitle(editingProduct.title);
      setPrice(String(editingProduct.price));
      setCompareAtPrice(editingProduct.compareAtPrice ? String(editingProduct.compareAtPrice) : '');
      setCategory(editingProduct.category);
      setFabricAndHandwork(editingProduct.fabricAndHandwork);
      setDescription(editingProduct.description);
      setCraftOrigin(editingProduct.craftOrigin || '');
      setArtisanHours(editingProduct.artisanHours || '');
      setStylingNote(editingProduct.stylingNote || '');
      setBadge(editingProduct.badge || '');
      setDeliveryEstimate(editingProduct.deliveryEstimate || 'Made to order in 7 days');
      setInStock(editingProduct.inStock);
      setSizes(editingProduct.sizes);
      setSizeStock(
        editingProduct.sizeStock ||
          Object.fromEntries(editingProduct.sizes.map((s) => [s, 5]))
      );
      setPrimaryImage(editingProduct.primaryImage);
      setHoverImage(editingProduct.hoverImage || editingProduct.primaryImage);
      setPrimaryTransform(editingProduct.primaryTransform || DEFAULT_TRANSFORM);
      setHoverTransform(editingProduct.hoverTransform || DEFAULT_TRANSFORM);
    } else {
      setTitle('');
      setPrice('10500');
      setCompareAtPrice('12500');
      setCategory('Three-Piece Sets');
      setFabricAndHandwork('Pure Raw Silk • Hand-crafted Zardosi & Pearl Maggam Work');
      setDescription('');
      setCraftOrigin('');
      setArtisanHours('');
      setStylingNote('');
      setBadge('Studio New');
      setDeliveryEstimate('Made to order in 7 days');
      setInStock(true);
      setSizes(['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom Stitching (Send Measurements)']);
      setSizeStock({
        XS: 2,
        S: 4,
        M: 5,
        L: 4,
        XL: 3,
        XXL: 2,
        'Custom Stitching (Send Measurements)': 10,
      });
      setPrimaryImage('/images/maggam-blouse-1.jpg');
      setHoverImage('/images/maggam-blouse-detail.jpg');
      setPrimaryTransform(DEFAULT_TRANSFORM);
      setHoverTransform(DEFAULT_TRANSFORM);
    }
    setActiveSlot('primary');
    setPreviewMode('primary');
    setErrorMsg(null);
  }, [open, editingProduct]);

  if (!open) return null;

  const activeTransform = activeSlot === 'primary' ? primaryTransform : hoverTransform;
  const setActiveTransform = (patch: Partial<ImageTransform>) => {
    if (activeSlot === 'primary') {
      setPrimaryTransform((prev) => ({ ...prev, ...patch }));
    } else {
      setHoverTransform((prev) => ({ ...prev, ...patch }));
    }
  };

  const handleFileUpload = async (file: File, targetSlot: 'primary' | 'hover') => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setUploadBusy(true);
    setErrorMsg(null);
    try {
      const compressedDataUrl = await compressImageFile(file);
      if (targetSlot === 'primary') {
        setPrimaryImage(compressedDataUrl);
      } else {
        setHoverImage(compressedDataUrl);
      }
      setPreviewMode(targetSlot);
    } catch {
      setErrorMsg('Could not process that image. Please try another file.');
    } finally {
      setUploadBusy(false);
    }
  };

  const handleSwapImages = () => {
    const tempImg = primaryImage;
    const tempTf = primaryTransform;
    setPrimaryImage(hoverImage);
    setPrimaryTransform(hoverTransform);
    setHoverImage(tempImg);
    setHoverTransform(tempTf);
  };

  const toggleSize = (size: SizeOption) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(price);
    const parsedCompare = compareAtPrice ? Number(compareAtPrice) : undefined;
    if (!title.trim() || !parsedPrice || parsedPrice <= 0) {
      setErrorMsg('Please provide a valid design title and price in ₹.');
      return;
    }
    if (sizes.length === 0) {
      setErrorMsg('Select at least one available size option.');
      return;
    }

    onSave(
      {
        title: title.trim(),
        price: parsedPrice,
        compareAtPrice: parsedCompare && parsedCompare > parsedPrice ? parsedCompare : undefined,
        category,
        fabricAndHandwork: fabricAndHandwork.trim() || 'Handcrafted Boutique Silk',
        description:
          description.trim() ||
          'Custom-tailored at Maguva’s Designing Hub, Vijayawada with fine handwork.',
        craftOrigin: craftOrigin.trim() || undefined,
        artisanHours: artisanHours.trim() || undefined,
        stylingNote: stylingNote.trim() || undefined,
        primaryImage,
        hoverImage: hoverImage || primaryImage,
        primaryTransform,
        hoverTransform,
        sizes,
        sizeStock,
        inStock,
        badge: badge.trim() || undefined,
        deliveryEstimate: deliveryEstimate.trim() || undefined,
      },
      editingProduct?.id
    );
    onClose();
  };

  const computedDiscountPct =
    compareAtPrice && Number(compareAtPrice) > Number(price) && Number(price) > 0
      ? Math.round(((Number(compareAtPrice) - Number(price)) / Number(compareAtPrice)) * 100)
      : 0;

  const handleApplyDiscountPct = (pct: number) => {
    const baseCompare = Number(compareAtPrice) > Number(price) ? Number(compareAtPrice) : Number(price);
    if (!baseCompare || baseCompare <= 0) return;
    setCompareAtPrice(String(baseCompare));
    setPrice(String(Math.round(baseCompare * (1 - pct / 100))));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl bg-[#FAF8F5] rounded-2xl border border-[#E7E0D8] shadow-2xl overflow-hidden flex flex-col max-h-[94vh] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#F3EFEA] border-b border-[#E7E0D8] flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#9A6B42] font-semibold">
              Atelier Studio • Live Storefront Sync
            </p>
            <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
              {editingProduct ? `Edit: ${editingProduct.title}` : 'Add New Boutique Design'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-[#E7E0D8] flex items-center justify-center text-[#1C1917] cursor-pointer"
            aria-label="Close Editor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto warm-scrollbar p-6">
          {errorMsg && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* LEFT: Built-in Image Uploader, Studio Editor & Live 3:4 Card Preview */}
            <div className="lg:col-span-5 space-y-5">
              <div className="p-4 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
                    <Sliders className="w-4 h-4 text-[#9A6B42]" />
                    <span>Built-In Image Studio</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSwapImages}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] text-[11px] font-medium text-[#1C1917] hover:border-[#9A6B42] hover:text-[#9A6B42] transition-colors cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3 h-3" />
                    <span>Swap Primary / Hover</span>
                  </button>
                </div>

                {/* Slot Tabs */}
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8]">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSlot('primary');
                      setPreviewMode('primary');
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      activeSlot === 'primary'
                        ? 'bg-[#1C1917] text-[#FAF8F5]'
                        : 'text-[#1C1917]/70 hover:text-[#1C1917]'
                    }`}
                  >
                    Primary Look Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSlot('hover');
                      setPreviewMode('hover');
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      activeSlot === 'hover'
                        ? 'bg-[#1C1917] text-[#FAF8F5]'
                        : 'text-[#1C1917]/70 hover:text-[#1C1917]'
                    }`}
                  >
                    Hover Close-Up Photo
                  </button>
                </div>

                {/* Drag & Drop Upload Zone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const droppedFile = e.dataTransfer.files?.[0];
                    if (droppedFile) handleFileUpload(droppedFile, activeSlot);
                  }}
                  className={`relative rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                    isDragging
                      ? 'border-[#9A6B42] bg-[#9A6B42]/10'
                      : 'border-[#D6CBC0] bg-[#FAF8F5]/75 hover:border-[#9A6B42]'
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    id={`upload-${activeSlot}`}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file, activeSlot);
                    }}
                  />
                  <label
                    htmlFor={`upload-${activeSlot}`}
                    className="flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-full bg-[#F3EFEA] text-[#9A6B42] flex items-center justify-center">
                      {uploadBusy ? (
                        <Upload className="w-4 h-4 animate-bounce" />
                      ) : (
                        <ImagePlus className="w-4 h-4" />
                      )}
                    </div>
                    <p className="text-xs font-semibold text-[#1C1917]">
                      {uploadBusy
                        ? 'Compressing for fast storefront...'
                        : `Drop or click to upload ${
                            activeSlot === 'primary' ? 'Primary' : 'Hover Close-Up'
                          } image`}
                    </p>
                    <p className="text-[10px] text-[#1C1917]/60">
                      Auto-compressed under 250KB via HTML5 Canvas
                    </p>
                  </label>
                </div>

                {/* Optional Direct Image URL Input */}
                <input
                  type="text"
                  value={activeSlot === 'primary' ? primaryImage : hoverImage}
                  onChange={(e) =>
                    activeSlot === 'primary'
                      ? setPrimaryImage(e.target.value)
                      : setHoverImage(e.target.value)
                  }
                  placeholder="Or paste an image URL..."
                  className="w-full px-3 py-2 rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] text-[11px] text-[#1C1917] focus:outline-none focus:border-[#9A6B42]"
                />

                {/* Interactive Image Sliders */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#1C1917]">
                      Adjust {activeSlot === 'primary' ? 'Primary' : 'Hover'} Framing
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTransform(DEFAULT_TRANSFORM)}
                      className="inline-flex items-center gap-1 text-[#9A6B42] hover:text-[#1C1917] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-[#1C1917]/75 mb-1">
                      <span>Zoom / Crop</span>
                      <span>{activeTransform.zoom.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="1.5"
                      step="0.02"
                      value={activeTransform.zoom}
                      onChange={(e) => setActiveTransform({ zoom: parseFloat(e.target.value) })}
                      className="w-full accent-[#9A6B42] cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-[#1C1917]/75 mb-1">
                      <span>Vertical Framing (Y-Axis)</span>
                      <span>{activeTransform.offsetY}%</span>
                    </div>
                    <input
                      type="range"
                      min="-25"
                      max="25"
                      step="1"
                      value={activeTransform.offsetY}
                      onChange={(e) =>
                        setActiveTransform({ offsetY: parseInt(e.target.value, 10) })
                      }
                      className="w-full accent-[#9A6B42] cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-[11px] text-[#1C1917]/75 mb-1">
                        <span>Brightness</span>
                        <span>{activeTransform.brightness}%</span>
                      </div>
                      <input
                        type="range"
                        min="85"
                        max="120"
                        step="1"
                        value={activeTransform.brightness}
                        onChange={(e) =>
                          setActiveTransform({ brightness: parseInt(e.target.value, 10) })
                        }
                        className="w-full accent-[#9A6B42] cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-[#1C1917]/75 mb-1">
                        <span>Warmth</span>
                        <span>{activeTransform.warmth}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="30"
                        step="1"
                        value={activeTransform.warmth}
                        onChange={(e) =>
                          setActiveTransform({ warmth: parseInt(e.target.value, 10) })
                        }
                        className="w-full accent-[#9A6B42] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Live 3:4 Card Preview */}
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#9A6B42]">
                    Live 3:4 Storefront Preview
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('primary')}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-medium cursor-pointer ${
                        previewMode === 'primary'
                          ? 'bg-[#1C1917] text-[#FAF8F5]'
                          : 'bg-[#F3EFEA] text-[#1C1917]'
                      }`}
                    >
                      Default
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('hover')}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-medium cursor-pointer ${
                        previewMode === 'hover'
                          ? 'bg-[#1C1917] text-[#FAF8F5]'
                          : 'bg-[#F3EFEA] text-[#1C1917]'
                      }`}
                    >
                      On Hover
                    </button>
                  </div>
                </div>

                <div className="max-w-[230px] mx-auto">
                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#F3EFEA] border border-[#E7E0D8]">
                    <img
                      src={previewMode === 'primary' ? primaryImage : hoverImage || primaryImage}
                      alt="Live card preview"
                      style={buildImageStyle(
                        previewMode === 'primary' ? primaryTransform : hoverTransform
                      )}
                      className="w-full h-full object-cover"
                    />
                    {badge && (
                      <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF8F5]/90 text-[9px] font-semibold text-[#1C1917]">
                        <Sparkles className="w-2.5 h-2.5 text-[#9A6B42]" />
                        {badge}
                      </span>
                    )}
                  </div>
                  <div className="pt-2">
                    <p className="text-[10px] uppercase tracking-wider text-[#9A6B42]">{category}</p>
                    <p className="font-editorial text-base font-semibold text-[#1C1917] truncate">
                      {title || 'Your Design Title'}
                    </p>
                    <p className="text-xs font-semibold text-[#1C1917]">
                      {formatINR(Number(price) || 0)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Product Details Inputs */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                  Design Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Amaravati Gold Zardosi Bridal Blouse"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="100"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                    Compare-at MRP (₹)
                  </label>
                  <input
                    type="number"
                    value={compareAtPrice}
                    onChange={(e) => setCompareAtPrice(e.target.value)}
                    placeholder="Optional MRP"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                    Badge Tag
                  </label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    placeholder="e.g., FESTIVE OFFER"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                  />
                </div>
              </div>

              {/* Quick Discount Percentage Helper */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#1C1917]/70 font-medium">
                  Quick Discount:{' '}
                  {computedDiscountPct > 0 && (
                    <strong className="text-[#9A6B42]">{computedDiscountPct}% OFF</strong>
                  )}
                </span>
                {[10, 15, 20, 25].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => handleApplyDiscountPct(pct)}
                    className="px-2.5 py-1 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] hover:border-[#9A6B42] text-[11px] font-semibold cursor-pointer"
                  >
                    Set {pct}% OFF
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                    Delivery / Stitching Estimate
                  </label>
                  <input
                    type="text"
                    value={deliveryEstimate}
                    onChange={(e) => setDeliveryEstimate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                  Fabric &amp; Maggam Work Details *
                </label>
                <input
                  type="text"
                  required
                  value={fabricAndHandwork}
                  onChange={(e) => setFabricAndHandwork(e.target.value)}
                  placeholder="e.g., Pure Raw Silk • Gold Zardosi, Dabka & Pearls"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                  Editorial Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe artisan hours, occasion suitability, lining comfort, and customisation options..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
                />
              </div>

              {/* Design Story & Craft History Inputs */}
              <div className="p-4 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8] space-y-3">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#9A6B42] font-semibold">
                  Design Story &amp; Craft History (PDP Editorial Note)
                </p>
                <div>
                  <label className="block text-xs font-medium text-[#1C1917] mb-1">
                    Weave / Craft Origin &amp; History
                  </label>
                  <textarea
                    rows={2}
                    value={craftOrigin}
                    onChange={(e) => setCraftOrigin(e.target.value)}
                    placeholder="e.g., Authentic three-shuttle Korvai weaving from Kanchipuram..."
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      Artisan Hours &amp; Detailing
                    </label>
                    <input
                      type="text"
                      value={artisanHours}
                      onChange={(e) => setArtisanHours(e.target.value)}
                      placeholder="e.g., 42 hours of hand-cut dana & zardosi"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#1C1917] mb-1">
                      Styling &amp; Occasion Note
                    </label>
                    <input
                      type="text"
                      value={stylingNote}
                      onChange={(e) => setStylingNote(e.target.value)}
                      placeholder="e.g., Pair with Kemp temple jewellery..."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-xs focus:outline-none focus:border-[#9A6B42]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-2">
                  Available Sizes &amp; Per-Size Stock Guardrail
                </label>
                <div className="flex flex-wrap gap-2">
                  {STANDARD_SIZES.map((sz) => {
                    const active = sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#1C1917] text-[#FAF8F5] border-[#1C1917]'
                            : 'bg-[#F3EFEA] text-[#1C1917]/75 border-[#E7E0D8] hover:border-[#9A6B42]'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        <span>{sz}</span>
                      </button>
                    );
                  })}
                </div>

                {sizes.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {sizes.map((sz) => (
                      <div
                        key={`stock-${sz}`}
                        className="p-2 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] flex items-center justify-between gap-2"
                      >
                        <span className="text-[11px] font-semibold text-[#1C1917] truncate">
                          {sz.startsWith('Custom') ? 'Custom' : sz}
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={sizeStock[sz] ?? 5}
                          onChange={(e) =>
                            setSizeStock((prev) => ({
                              ...prev,
                              [sz]: Math.max(0, parseInt(e.target.value, 10) || 0),
                            }))
                          }
                          className="w-14 px-2 py-1 rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] text-xs text-center font-semibold"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F3EFEA] border border-[#E7E0D8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="w-4 h-4 accent-[#9A6B42] cursor-pointer"
                />
                <span className="text-xs sm:text-sm font-medium text-[#1C1917]">
                  Available for Immediate Order / Custom Stitching (In Stock)
                </span>
              </label>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E7E0D8]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-full border border-[#E7E0D8] text-xs font-semibold text-[#1C1917] hover:bg-[#F3EFEA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold hover:bg-[#9A6B42] transition-colors shadow-md cursor-pointer"
                >
                  {editingProduct ? 'Save Changes to Storefront' : 'Publish to Storefront'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
