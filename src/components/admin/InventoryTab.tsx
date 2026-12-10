import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Category, Product } from '../../types';
import { buildImageStyle, formatINR } from '../../utils/formatters';
import { ProductEditorModal } from './ProductEditorModal';

export const InventoryTab: React.FC = () => {
  const { products, categories, addProduct, updateProduct, deleteProduct, toggleProductStock } =
    useStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = categoryFilter === 'All' || p.category === categoryFilter;
      const qMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.fabricAndHandwork.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [products, search, categoryFilter]);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setEditorOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setEditorOpen(true);
  };

  const handleSave = (data: Omit<Product, 'id' | 'createdAt'>, existingId?: string) => {
    if (existingId) {
      updateProduct(existingId, data);
    } else {
      addProduct(data);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8]">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#9A6B42] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search inventory by design or fabric..."
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] text-xs sm:text-sm focus:outline-none focus:border-[#9A6B42]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as Category | 'All')}
            className="px-4 py-2 rounded-full bg-[#FAF8F5] border border-[#E7E0D8] text-xs sm:text-sm font-medium focus:outline-none focus:border-[#9A6B42] cursor-pointer"
          >
            <option value="All">All Categories ({products.length})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs sm:text-sm font-semibold hover:bg-[#9A6B42] transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Design</span>
        </button>
      </div>

      {/* Product Rows */}
      <div className="grid grid-cols-1 gap-3">
        {filtered.length === 0 ? (
          <div className="py-12 text-center rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8]">
            <p className="font-editorial text-2xl font-semibold text-[#1C1917]">
              No matching designs
            </p>
            <p className="text-xs text-[#1C1917]/65 mt-1">
              Clear your search filter or add a new creation.
            </p>
          </div>
        ) : (
          filtered.map((product) => (
            <div
              key={product.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#FAF8F5] border border-[#E7E0D8] hover:border-[#9A6B42]/50 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#F3EFEA] border border-[#E7E0D8] shrink-0">
                  <img
                    src={product.primaryImage}
                    alt={product.title}
                    style={buildImageStyle(product.primaryTransform)}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[#9A6B42] font-semibold">
                      {product.category}
                    </span>
                    {product.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-[#F3EFEA] text-[10px] font-medium text-[#1C1917] border border-[#E7E0D8]">
                        {product.badge}
                      </span>
                    )}
                  </div>
                  <h4 className="font-editorial text-xl font-semibold text-[#1C1917] truncate">
                    {product.title}
                  </h4>
                  <p className="text-xs text-[#1C1917]/65 truncate">
                    {product.fabricAndHandwork}
                  </p>
                  <p className="text-sm font-semibold text-[#1C1917]">
                    {formatINR(product.price)}
                    {product.compareAtPrice && (
                      <span className="ml-2 text-xs font-normal text-[#1C1917]/45 line-through">
                        {formatINR(product.compareAtPrice)}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:shrink-0 justify-end">
                {/* Instant In Stock / Sold Out Toggle */}
                <button
                  type="button"
                  onClick={() => toggleProductStock(product.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    product.inStock
                      ? 'bg-emerald-950/10 text-emerald-900 border-emerald-900/25 hover:bg-emerald-950/15'
                      : 'bg-amber-950/10 text-amber-900 border-amber-900/25 hover:bg-amber-950/15'
                  }`}
                >
                  {product.inStock ? 'In Stock' : 'Sold Out'}
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenEdit(product)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-xs font-medium text-[#1C1917] hover:border-[#9A6B42] hover:text-[#9A6B42] transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => deleteProduct(product.id)}
                  className="p-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-[#1C1917]/65 hover:text-red-700 hover:border-red-300 transition-colors cursor-pointer"
                  aria-label="Delete product"
                  title="Delete Design"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ProductEditorModal
        open={editorOpen}
        editingProduct={editingProduct}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
};
