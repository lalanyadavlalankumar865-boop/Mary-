import React, { useState } from 'react';
import { Star, ShoppingBag, Scale, ChevronDown, ChevronUp, Check, Info, ShieldCheck, Ruler } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, selectedSize?: string, selectedColor?: string) => void;
  onCompare: (product: Product) => void;
  onOpenDetails: (product: Product) => void;
  onOpenSizeGuide?: (category: string) => void;
  isInCart?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onCompare,
  onOpenDetails,
  onOpenSizeGuide,
  isInCart = false,
}) => {
  const [showProsCons, setShowProsCons] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes ? product.sizes[0] : '');
  const [addedAnimation, setAddedAnimation] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product, selectedSize);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1500);
  };

  const isWearable = product.category === 'Fashion' || product.sizes;

  return (
    <div
      id={`product-card-${product.id}`}
      className="group relative bg-white rounded-2xl border border-gray-150 hover:border-rose-300 hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden text-left"
    >
      {/* Top Media & Tags */}
      <div className="relative aspect-4/3 w-full bg-gray-50 overflow-hidden cursor-pointer" onClick={() => onOpenDetails(product)}>
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          referrerPolicy="no-referrer"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {product.dealTag && (
            <span className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs uppercase tracking-wider">
              {product.dealTag}
            </span>
          )}
          {product.discountPercentage > 0 && (
            <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
              {product.discountPercentage}% OFF
            </span>
          )}
        </div>

        {/* Category & Stock Indicator */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1.5 z-10">
          {product.inStock ? (
            <span className="bg-white/90 backdrop-blur-xs text-emerald-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-200">
              ● In Stock
            </span>
          ) : (
            <span className="bg-white/90 backdrop-blur-xs text-rose-600 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-rose-200">
              ● Out of Stock
            </span>
          )}
        </div>
      </div>

      {/* Body Information */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Brand & Category */}
          <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
            <span className="font-semibold uppercase tracking-wider text-rose-600">{product.brand}</span>
            <span>{product.subCategory || product.category}</span>
          </div>

          {/* Title */}
          <h3
            onClick={() => onOpenDetails(product)}
            className="text-sm sm:text-base font-bold text-gray-900 line-clamp-2 hover:text-rose-600 cursor-pointer transition-colors leading-snug mb-1.5"
            title={product.name}
          >
            {product.name}
          </h3>

          {/* Ratings */}
          <div className="flex items-center gap-1.5 mb-2.5">
            <div className="flex items-center bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-md text-amber-700 font-bold text-xs">
              <Star className="w-3 h-3 fill-amber-400 text-amber-500 mr-0.5" />
              {product.rating}
            </div>
            <span className="text-[11px] text-gray-500">
              ({product.reviewCount.toLocaleString()} reviews)
            </span>
          </div>

          {/* Price Section */}
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-lg sm:text-xl font-extrabold text-gray-900">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-gray-400 line-through">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {/* Best For Callout */}
          {product.bestFor && (
            <div className="bg-rose-50/70 border border-rose-100 rounded-lg p-2 text-xs text-rose-900 mb-3 flex items-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
              <span>
                <strong className="font-semibold">Mary's verdict:</strong> Best for {product.bestFor}
              </span>
            </div>
          )}

          {/* Size Selector if available */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="mb-3">
              <div className="flex items-center justify-between text-[11px] text-gray-600 mb-1">
                <span>Select Size:</span>
                {onOpenSizeGuide && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenSizeGuide(product.category);
                    }}
                    className="text-rose-600 hover:underline flex items-center gap-0.5 font-medium"
                  >
                    <Ruler className="w-3 h-3" /> Size Guide
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSize(sz);
                    }}
                    className={`px-2 py-1 text-xs rounded-md border font-medium transition-colors ${
                      selectedSize === sz
                        ? 'border-rose-600 bg-rose-50 text-rose-700 font-bold'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Key Feature Bullets */}
          <ul className="text-xs text-gray-600 space-y-1 mb-3">
            {product.features.slice(0, 2).map((feat, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="text-rose-500 font-bold">✓</span>
                <span className="line-clamp-1">{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pros & Cons Accordion */}
        <div className="border-t border-gray-100 pt-2 mb-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowProsCons(!showProsCons);
            }}
            className="w-full flex items-center justify-between text-xs text-gray-500 hover:text-gray-900 py-1"
          >
            <span className="font-medium flex items-center gap-1">
              <Info className="w-3 h-3 text-rose-500" /> Honest Pros & Cons
            </span>
            {showProsCons ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showProsCons && (
            <div className="mt-2 space-y-1.5 bg-gray-50 p-2 rounded-lg text-[11px] animate-fadeIn">
              <div>
                <span className="font-semibold text-emerald-700">👍 Pros:</span>
                <p className="text-gray-600 mt-0.5">{product.pros.join(', ')}</p>
              </div>
              <div>
                <span className="font-semibold text-amber-700">⚠️ Cons:</span>
                <p className="text-gray-600 mt-0.5">{product.cons.join(', ')}</p>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            id={`btn-compare-${product.id}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCompare(product);
            }}
            className="w-full py-2 px-2 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors flex items-center justify-center gap-1"
          >
            <Scale className="w-3.5 h-3.5 text-gray-500" />
            Compare
          </button>

          <button
            id={`btn-add-cart-${product.id}`}
            type="button"
            onClick={handleAdd}
            disabled={!product.inStock}
            className={`w-full py-2 px-2 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-1 shadow-xs ${
              !product.inStock
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : addedAnimation || isInCart
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600 hover:bg-rose-700 text-white'
            }`}
          >
            {addedAnimation ? (
              <>
                <Check className="w-3.5 h-3.5" /> Added!
              </>
            ) : isInCart ? (
              <>
                <Check className="w-3.5 h-3.5" /> In Cart (+1)
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
