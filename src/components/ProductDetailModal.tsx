import React, { useState } from 'react';
import { X, Star, ShoppingBag, Scale, ShieldCheck, Truck, RefreshCw, Check } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, selectedSize?: string) => void;
  onCompare: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
  onAddToCart,
  onCompare,
}) => {
  const [selectedSize, setSelectedSize] = useState<string>(product?.sizes ? product.sizes[0] : '');
  const [added, setAdded] = useState(false);

  if (!isOpen || !product) return null;

  const handleAdd = () => {
    onAddToCart(product, selectedSize);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-gray-150 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-150 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="font-bold uppercase text-rose-600">{product.brand}</span>
            <span>/</span>
            <span>{product.category}</span>
          </div>

          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
          
          {/* Left: Image & Quick Badges */}
          <div className="space-y-4">
            <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-gray-50 border border-gray-150">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              {product.dealTag && (
                <span className="absolute top-2 left-2 bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                  {product.dealTag}
                </span>
              )}
            </div>

            {/* Mary Trust Guarantee Badges */}
            <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-gray-600">
              <div className="p-2 bg-gray-50 rounded-lg border border-gray-200">
                <Truck className="w-4 h-4 mx-auto text-emerald-600 mb-1" />
                <span className="font-semibold block">Fast Delivery</span>
                <span>2-3 Days</span>
              </div>
              <div className="p-2 bg-gray-50 rounded-lg border border-gray-200">
                <RefreshCw className="w-4 h-4 mx-auto text-rose-600 mb-1" />
                <span className="font-semibold block">7-Day Return</span>
                <span>100% Refund</span>
              </div>
              <div className="p-2 bg-gray-50 rounded-lg border border-gray-200">
                <ShieldCheck className="w-4 h-4 mx-auto text-blue-600 mb-1" />
                <span className="font-semibold block">100% Genuine</span>
                <span>Brand Warranty</span>
              </div>
            </div>
          </div>

          {/* Right: Info & Actions */}
          <div className="space-y-4 flex flex-col justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug">{product.name}</h2>
              
              {/* Rating & Reviews */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md text-amber-700 font-bold text-xs">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500 mr-1" />
                  {product.rating}
                </div>
                <span className="text-xs text-gray-500">({product.reviewCount.toLocaleString()} Verified Customer Reviews)</span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-2.5 mt-3">
                <span className="text-2xl font-extrabold text-gray-900">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-sm text-gray-400 line-through">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
                {product.discountPercentage > 0 && (
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                    {product.discountPercentage}% OFF
                  </span>
                )}
              </div>

              <p className="text-xs text-gray-600 mt-2 leading-relaxed">{product.description}</p>

              {/* Size Selector */}
              {product.sizes && (
                <div className="mt-3">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Available Sizes:</label>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`px-2.5 py-1 text-xs rounded-lg border font-semibold transition-all ${
                          selectedSize === sz
                            ? 'border-rose-600 bg-rose-50 text-rose-700 font-bold shadow-2xs'
                            : 'border-gray-200 text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Specifications */}
              {product.specs && (
                <div className="mt-4 pt-3 border-t border-gray-150">
                  <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Technical Specifications</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(product.specs).map(([key, val]) => (
                      <div key={key} className="bg-gray-50 p-2 rounded-lg">
                        <span className="text-gray-400 text-[11px] block">{key}</span>
                        <span className="font-semibold text-gray-800">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-gray-150 flex gap-2">
              <button
                onClick={() => {
                  onCompare(product);
                  onClose();
                }}
                className="flex-1 py-2.5 px-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Scale className="w-4 h-4 text-gray-600" /> Compare
              </button>

              <button
                onClick={handleAdd}
                className={`flex-1 py-2.5 px-3 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md ${
                  added ? 'bg-emerald-600 text-white' : 'bg-rose-600 hover:bg-rose-700 text-white'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" /> Added to Cart!
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" /> Add to Cart (₹{product.price.toLocaleString('en-IN')})
                  </>
                )}
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
