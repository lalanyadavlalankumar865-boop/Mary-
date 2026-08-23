import React, { useState } from 'react';
import { X, Search, Sparkles, Smartphone, Shirt, Utensils, Sparkle, ShoppingBasket, Baby, Dumbbell, ArrowRight } from 'lucide-react';
import { ProductCategory, Product } from '../types';
import { INITIAL_PRODUCTS } from '../data/mockCatalog';

interface CategoryBrowserProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCategory: (category: ProductCategory) => void;
  onSelectProduct: (product: Product) => void;
}

const CATEGORY_META = [
  { name: 'Fashion' as ProductCategory, icon: Shirt, color: 'text-rose-500 bg-rose-50 border-rose-200', desc: 'Clothes, shoes, ethnic wear & accessories' },
  { name: 'Electronics' as ProductCategory, icon: Smartphone, color: 'text-blue-500 bg-blue-50 border-blue-200', desc: 'Smartphones, laptops, headphones & gadgets' },
  { name: 'Home & Kitchen' as ProductCategory, icon: Utensils, color: 'text-amber-500 bg-amber-50 border-amber-200', desc: 'Air fryers, coffee makers & kitchenware' },
  { name: 'Beauty & Personal Care' as ProductCategory, icon: Sparkle, color: 'text-pink-500 bg-pink-50 border-pink-200', desc: 'Skincare serums, grooming kits & wellness' },
  { name: 'Grocery & Daily Essentials' as ProductCategory, icon: ShoppingBasket, color: 'text-emerald-500 bg-emerald-50 border-emerald-200', desc: 'Organic pulses, cold pressed oils & snacks' },
  { name: 'Kids & Baby' as ProductCategory, icon: Baby, color: 'text-purple-500 bg-purple-50 border-purple-200', desc: 'Baby prams, safety strollers & LEGO toys' },
  { name: 'Sports & Fitness' as ProductCategory, icon: Dumbbell, color: 'text-teal-500 bg-teal-50 border-teal-200', desc: 'Yoga mats, gym weights & running shoes' },
];

export const CategoryBrowser: React.FC<CategoryBrowserProps> = ({
  isOpen,
  onClose,
  onSelectCategory,
  onSelectProduct,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const filteredProducts = INITIAL_PRODUCTS.filter((p) => {
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchQuery =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQuery;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-xs" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-2xl bg-white shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-gray-150 flex items-center justify-between bg-rose-50/40">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
                Explore Shopping Categories
                <Sparkles className="w-4 h-4 text-rose-500" />
              </h3>
              <p className="text-xs text-gray-500">7 verified product categories with genuine pricing</p>
            </div>

            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-100">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search & Category Pills */}
          <div className="p-4 border-b border-gray-100 space-y-3 bg-gray-50/60">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search all categories, brands, or products..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-gray-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-rose-500 shadow-2xs"
              />
            </div>

            {/* Category selection row */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setSelectedCategory('All')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === 'All'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                All Categories ({INITIAL_PRODUCTS.length})
              </button>
              {CATEGORY_META.map((cat) => {
                const count = INITIAL_PRODUCTS.filter((p) => p.category === cat.name).length;
                const isSelected = selectedCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    <cat.icon className="w-3.5 h-3.5" />
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Grid Results */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm font-bold text-gray-600">No products found</p>
                <p className="text-xs mt-1">Try another search query or category filter</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      onSelectProduct(p);
                      onClose();
                    }}
                    className="p-3 bg-white rounded-xl border border-gray-200 hover:border-rose-400 hover:shadow-md transition-all cursor-pointer flex gap-3 text-left group"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-20 h-20 object-cover rounded-lg shrink-0 group-hover:scale-102 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] uppercase font-bold text-rose-600 block">{p.brand}</span>
                      <h4 className="text-xs font-bold text-gray-900 line-clamp-1 group-hover:text-rose-600">{p.name}</h4>
                      <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{p.bestFor || p.description}</p>
                      <div className="flex items-baseline gap-1.5 mt-1.5">
                        <span className="text-xs font-extrabold text-gray-900">
                          ₹{p.price.toLocaleString('en-IN')}
                        </span>
                        {p.discountPercentage > 0 && (
                          <span className="text-[10px] text-emerald-600 font-bold">
                            {p.discountPercentage}% OFF
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer with Ask Mary in Category */}
          {selectedCategory !== 'All' && (
            <div className="p-4 border-t border-gray-150 bg-gray-50 flex items-center justify-between">
              <span className="text-xs text-gray-600 font-medium">
                Want smart AI advice on {selectedCategory}?
              </span>
              <button
                onClick={() => {
                  onSelectCategory(selectedCategory as ProductCategory);
                  onClose();
                }}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl flex items-center gap-1 transition-colors shadow-xs"
              >
                Ask Mary <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
