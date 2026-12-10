import React, { useMemo, useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Category, Product } from '../../types';
import { ProductCard } from './ProductCard';
import { useCountdown } from '../../hooks/useCountdown';

interface ProductGridProps {
  selectedCategory: Category | 'All';
  onSelectCategory: (cat: Category | 'All') => void;
  onSelectProduct: (product: Product) => void;
}

type SortOrder = 'featured' | 'price-asc' | 'price-desc';

export const ProductGrid: React.FC<ProductGridProps> = ({
  selectedCategory,
  onSelectCategory,
  onSelectProduct,
}) => {
  const { products, siteConfig } = useStore();
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const countdown = useCountdown(siteConfig.promoEndsAt);

  const filteredProducts = useMemo(() => {
    const base =
      selectedCategory === 'All'
        ? products
        : products.filter((p) => p.category === selectedCategory);

    if (sortOrder === 'price-asc') {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortOrder === 'price-desc') {
      return [...base].sort((a, b) => b.price - a.price);
    }
    return base;
  }, [products, selectedCategory, sortOrder]);

  return (
    <section id="collection" className="py-12 sm:py-16 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#E7E0D8]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A6B42] font-semibold">
              {selectedCategory === 'All' ? 'The Complete Lookbook' : 'Category Edit'}
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
              {selectedCategory === 'All' ? "Maguva's Signature Collection" : selectedCategory}
            </h2>
            <p className="text-xs sm:text-sm text-[#1C1917]/65 mt-1">
              Showing {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'creation' : 'creations'} • Hover any piece to
              inspect weave &amp; embroidery close-ups
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F3EFEA] border border-[#E7E0D8] text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#9A6B42]" />
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                className="bg-transparent text-[#1C1917] font-medium focus:outline-none cursor-pointer"
                aria-label="Sort products"
              >
                <option value="featured">Curated Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* 4-column desktop / 2-column mobile grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center rounded-2xl bg-[#F3EFEA] border border-[#E7E0D8]">
            <p className="font-editorial text-2xl text-[#1C1917] font-semibold">
              No designs in this category yet
            </p>
            <p className="text-sm text-[#1C1917]/65 mt-1">
              Explore all our handcrafted creations or add new ones in the Staff Portal.
            </p>
            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#1C1917] text-[#FAF8F5] text-xs font-semibold hover:bg-[#9A6B42] transition-colors cursor-pointer"
            >
              Show All Designs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelectProduct}
                promoActive={siteConfig.promoEnabled}
                countdown={countdown}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
