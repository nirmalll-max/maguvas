import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types';
import { formatINR } from '../../utils/formatters';

interface SearchDrawerProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export const SearchDrawer: React.FC<SearchDrawerProps> = ({
  open,
  onClose,
  onSelectProduct,
}) => {
  const { products } = useStore();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fabricAndHandwork.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [products, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/55 backdrop-blur-xs flex justify-end animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#FAF8F5] h-full shadow-2xl border-l border-[#E7E0D8] flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 bg-[#F3EFEA] border-b border-[#E7E0D8] flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#9A6B42] font-semibold">
              Atelier Search
            </p>
            <h3 className="font-editorial text-2xl font-semibold text-[#1C1917]">
              Find Your Bespoke Design
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-[#E7E0D8] flex items-center justify-center text-[#1C1917] cursor-pointer"
            aria-label="Close Search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-[#E7E0D8]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#9A6B42] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Maggam, Kanjeevaram, Mother & Baby..."
              className="w-full pl-10 pr-9 py-2.5 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-sm text-[#1C1917] placeholder:text-[#1C1917]/45 focus:outline-none focus:border-[#9A6B42]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1C1917]/50 hover:text-[#1C1917] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 warm-scrollbar">
          {results.length === 0 ? (
            <div className="text-center py-14 space-y-2">
              <p className="font-editorial text-xl text-[#1C1917] font-semibold">
                No matching designs found
              </p>
              <p className="text-xs text-[#1C1917]/60">
                Try searching for &quot;Maggam&quot;, &quot;Saree&quot;, &quot;Chanderi&quot;, or
                &quot;Maternity&quot;.
              </p>
            </div>
          ) : (
            results.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectProduct(product);
                }}
                className="w-full flex items-center gap-3.5 p-2.5 rounded-xl bg-[#F3EFEA]/60 hover:bg-[#F3EFEA] border border-transparent hover:border-[#E7E0D8] text-left transition-all cursor-pointer group"
              >
                <img
                  src={product.primaryImage}
                  alt={product.title}
                  className="w-16 h-20 object-cover rounded-lg shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-[0.15em] text-[#9A6B42] font-medium">
                    {product.category}
                  </p>
                  <h4 className="font-editorial text-lg font-semibold text-[#1C1917] group-hover:text-[#9A6B42] transition-colors line-clamp-1">
                    {product.title}
                  </h4>
                  <p className="text-xs text-[#1C1917]/65 line-clamp-1">
                    {product.fabricAndHandwork}
                  </p>
                  <p className="text-sm font-semibold text-[#1C1917] mt-1">
                    {formatINR(product.price)}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
