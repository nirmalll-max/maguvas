import React, { useState } from 'react';
import { Edit3, FolderPlus, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CategoryItem } from '../../types';
import { compressImageFile } from '../../utils/formatters';

export const CategoriesTab: React.FC = () => {
  const { categories, products, addCategory, updateCategory, deleteCategory, showToast } =
    useStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [image, setImage] = useState('/images/hero-editorial.jpg');
  const [showInNav, setShowInNav] = useState(true);
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setImage('/images/hero-editorial.jpg');
    setShowInNav(true);
  };

  const handleEdit = (cat: CategoryItem) => {
    setEditingId(cat.id);
    setName(cat.name);
    setImage(cat.image);
    setShowInNav(cat.showInNav !== false);
  };

  const handleImageUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setUploading(true);
    try {
      const compressed = await compressImageFile(file, 500, 500, 140 * 1024);
      setImage(compressed);
      showToast('Category thumbnail compressed & ready');
    } catch {
      showToast('Could not process thumbnail');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter a category name');
      return;
    }
    if (editingId) {
      updateCategory(editingId, {
        name: name.trim(),
        image: image.trim() || '/images/hero-editorial.jpg',
        showInNav,
      });
    } else {
      addCategory({
        name: name.trim(),
        image: image.trim() || '/images/hero-editorial.jpg',
        showInNav,
      });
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
              <FolderPlus className="w-4 h-4" />
              <span>{editingId ? 'Edit Category' : 'Add Unlimited Category'}</span>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-[#9A6B42] underline cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full p-[3px] border-2 border-[#9A6B42] shrink-0 overflow-hidden bg-[#FAF8F5]">
              <img
                src={image}
                alt="Category thumbnail"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="flex-1 space-y-2">
              <input
                type="file"
                accept="image/*"
                id="cat-thumb-upload"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload(file);
                }}
              />
              <label
                htmlFor="cat-thumb-upload"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] hover:border-[#9A6B42] text-xs font-semibold cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5 text-[#9A6B42]" />
                <span>{uploading ? 'Compressing...' : 'Upload Circular Thumbnail'}</span>
              </label>
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Or paste image URL..."
                className="w-full px-3 py-1.5 rounded-lg bg-[#FAF8F5] border border-[#E7E0D8] text-[11px] focus:outline-none focus:border-[#9A6B42]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Bridal Lehengas / Pattu Pavadai / Organza Dupattas"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E7E0D8] text-sm focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs font-medium text-[#1C1917] cursor-pointer">
            <input
              type="checkbox"
              checked={showInNav}
              onChange={(e) => setShowInNav(e.target.checked)}
              className="w-4 h-4 accent-[#9A6B42] cursor-pointer"
            />
            <span>Display in Top Storefront Navbar</span>
          </label>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold hover:bg-[#9A6B42] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Save Category Changes' : 'Create Category'}</span>
          </button>
        </form>
      </div>

      {/* Category List */}
      <div className="lg:col-span-7 space-y-3">
        <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
          Active Storefront Categories ({categories.length})
        </h3>
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat.name).length;
          return (
            <div
              key={cat.id}
              className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8]"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-14 h-14 rounded-full p-[2px] border border-[#9A6B42] shrink-0 overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h4 className="font-editorial text-xl font-semibold text-[#1C1917] truncate">
                    {cat.name}
                  </h4>
                  <p className="text-xs text-[#1C1917]/65">
                    {count} product{count === 1 ? '' : 's'} •{' '}
                    {cat.showInNav !== false ? 'Visible in Navbar' : 'Category Strip Only'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(cat)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-xs font-medium hover:border-[#9A6B42] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  className="p-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-[#1C1917]/65 hover:text-red-700 hover:border-red-300 cursor-pointer"
                  title="Delete Category"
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
