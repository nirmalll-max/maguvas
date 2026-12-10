import React from 'react';
import { Category } from '../../types';
import { useStore } from '../../context/StoreContext';

interface CategoryStripProps {
  selectedCategory: Category | 'All';
  onSelectCategory: (cat: Category | 'All') => void;
}

export const CategoryStrip: React.FC<CategoryStripProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const { categories } = useStore();

  const items = [
    { id: 'all', name: 'All Edits', value: 'All' as const, image: '/images/hero-editorial.jpg' },
    ...categories.map((c) => ({
      id: c.id,
      name: c.name,
      value: c.name,
      image: c.image || '/images/hero-editorial.jpg',
    })),
  ];

  return (
    <section className="py-8 sm:py-10 border-b border-[#E7E0D8] bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#9A6B42] font-semibold">
              Curated Categories
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              Shop by Craft &amp; Occasion
            </h2>
          </div>
          {selectedCategory !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="text-xs font-medium text-[#9A6B42] underline underline-offset-4 hover:text-[#1C1917] cursor-pointer"
            >
              View All
            </button>
          )}
        </div>

        <div className="flex items-start gap-4 sm:gap-7 overflow-x-auto no-scrollbar pb-2">
          {items.map((item) => {
            const isActive = selectedCategory === item.value;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectCategory(item.value);
                  document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group flex flex-col items-center gap-2.5 shrink-0 cursor-pointer focus:outline-none"
              >
                <div
                  className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full p-[3px] transition-all duration-300 ${
                    isActive
                      ? 'border-2 border-[#9A6B42] scale-105 shadow-md bg-[#F3EFEA]'
                      : 'border border-[#9A6B42]/55 group-hover:border-[#9A6B42] group-hover:scale-[1.03]'
                  }`}
                >
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#F3EFEA]">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/images/hero-editorial.jpg';
                      }}
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                </div>
                <span
                  className={`text-xs text-center max-w-[98px] leading-tight transition-colors ${
                    isActive
                      ? 'text-[#9A6B42] font-semibold'
                      : 'text-[#1C1917]/80 group-hover:text-[#9A6B42]'
                  }`}
                >
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
