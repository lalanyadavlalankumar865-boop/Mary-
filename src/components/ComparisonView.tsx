import React from 'react';
import { Award, Check, ShoppingBag, X } from 'lucide-react';
import { ComparisonData, Product } from '../types';

interface ComparisonViewProps {
  comparison: ComparisonData;
  onAddToCart: (product: Product) => void;
  onClose?: () => void;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({
  comparison,
  onAddToCart,
  onClose,
}) => {
  const { productA, productB, verdict, winnerId, comparisonPoints } = comparison;

  return (
    <div id="comparison-card" className="bg-white rounded-2xl border border-indigo-100 shadow-md p-4 sm:p-5 my-3 text-left overflow-hidden">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-gray-900 text-sm sm:text-base">
              Product Comparison: {productA.name.split(' ')[0]} vs {productB.name.split(' ')[0]}
            </h4>
            <p className="text-xs text-gray-500">Mary's expert side-by-side breakdown</p>
          </div>
        </div>

        {onClose && (
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Products Top Header Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4">
        
        {/* Product A */}
        <div className={`relative p-3 rounded-xl border transition-all ${
          winnerId === productA.id
            ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-200'
            : 'border-gray-200 bg-gray-50/50'
        }`}>
          {winnerId === productA.id && (
            <span className="absolute -top-2.5 right-3 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
              ★ Mary's Pick
            </span>
          )}
          <img
            src={productA.image}
            alt={productA.name}
            className="w-full h-24 sm:h-28 object-cover rounded-lg mb-2"
            referrerPolicy="no-referrer"
          />
          <h5 className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-1">{productA.name}</h5>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-sm sm:text-base font-extrabold text-indigo-700">
              ₹{productA.price.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-gray-400 line-through">
              ₹{productA.originalPrice.toLocaleString('en-IN')}
            </span>
          </div>
          <button
            onClick={() => onAddToCart(productA)}
            className="mt-2.5 w-full py-1.5 px-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
          </button>
        </div>

        {/* Product B */}
        <div className={`relative p-3 rounded-xl border transition-all ${
          winnerId === productB.id
            ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-200'
            : 'border-gray-200 bg-gray-50/50'
        }`}>
          {winnerId === productB.id && (
            <span className="absolute -top-2.5 right-3 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
              ★ Mary's Pick
            </span>
          )}
          <img
            src={productB.image}
            alt={productB.name}
            className="w-full h-24 sm:h-28 object-cover rounded-lg mb-2"
            referrerPolicy="no-referrer"
          />
          <h5 className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-1">{productB.name}</h5>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-sm sm:text-base font-extrabold text-indigo-700">
              ₹{productB.price.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-gray-400 line-through">
              ₹{productB.originalPrice.toLocaleString('en-IN')}
            </span>
          </div>
          <button
            onClick={() => onAddToCart(productB)}
            className="mt-2.5 w-full py-1.5 px-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
          </button>
        </div>

      </div>

      {/* Comparison Points Matrix */}
      {comparisonPoints && comparisonPoints.length > 0 && (
        <div className="border border-gray-150 rounded-xl overflow-hidden mb-4">
          <div className="bg-gray-100/70 px-3 py-1.5 text-xs font-bold text-gray-700 grid grid-cols-3">
            <span>Feature</span>
            <span className="text-center">{productA.brand}</span>
            <span className="text-center">{productB.brand}</span>
          </div>
          <div className="divide-y divide-gray-100 text-xs">
            {comparisonPoints.map((pt, idx) => (
              <div key={idx} className="grid grid-cols-3 px-3 py-2 items-center hover:bg-gray-50/50">
                <span className="font-medium text-gray-700">{pt.feature}</span>
                <span className={`text-center px-1 ${pt.winner === 'A' ? 'font-bold text-indigo-700' : 'text-gray-600'}`}>
                  {pt.productAValue} {pt.winner === 'A' && '✓'}
                </span>
                <span className={`text-center px-1 ${pt.winner === 'B' ? 'font-bold text-indigo-700' : 'text-gray-600'}`}>
                  {pt.productBValue} {pt.winner === 'B' && '✓'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Verdict Callout */}
      <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-3 text-xs text-indigo-950">
        <p className="font-bold mb-1 flex items-center gap-1">
          <Check className="w-3.5 h-3.5 text-indigo-600" />
          Mary's Final Verdict:
        </p>
        <p className="text-indigo-900 leading-relaxed">{verdict}</p>
      </div>

    </div>
  );
};
