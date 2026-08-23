import React, { useState } from 'react';
import { Tag, Copy, Check, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { DealCoupon } from '../types';

interface DealsViewProps {
  deals: DealCoupon[];
  onApplyCoupon: (couponCode: string) => void;
}

export const DealsView: React.FC<DealsViewProps> = ({ deals, onApplyCoupon }) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleApply = (code: string) => {
    onApplyCoupon(code);
    setCopiedCode(code);
    confetti({
      particleCount: 60,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#e11d48', '#fbbf24', '#10b981', '#6366f1'],
    });
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <div id="deals-view-card" className="bg-gradient-to-br from-amber-500/10 via-rose-500/5 to-white rounded-2xl border border-amber-200 p-4 sm:p-5 my-3 text-left">
      <div className="flex items-center justify-between pb-3 border-b border-amber-200/60 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-gray-900 text-sm sm:text-base flex items-center gap-1.5">
              Active Offers & Discount Coupons
              <Sparkles className="w-4 h-4 text-amber-500" />
            </h4>
            <p className="text-xs text-gray-500">Apply instantly in cart for extra savings</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {deals.map((deal) => (
          <div
            key={deal.code}
            className="bg-white rounded-xl border border-dashed border-amber-300 p-3 flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden"
          >
            {/* Cutout circles for coupon look */}
            <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-amber-50/50 rounded-full border-r border-amber-300"></div>
            <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-amber-50/50 rounded-full border-l border-amber-300"></div>

            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="font-extrabold text-xs text-rose-600 uppercase tracking-wide">
                  {deal.discount}
                </span>
                <span className="text-[10px] bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded-md font-semibold">
                  Min ₹{deal.minOrder}
                </span>
              </div>
              <h5 className="font-bold text-gray-900 text-xs">{deal.title}</h5>
              <p className="text-[11px] text-gray-500 mt-1 leading-snug">{deal.description}</p>
            </div>

            <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
              <div className="bg-gray-100 px-2 py-1 rounded-md text-xs font-mono font-bold text-gray-800 tracking-wider">
                {deal.code}
              </div>

              <button
                onClick={() => handleApply(deal.code)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all flex items-center gap-1 ${
                  copiedCode === deal.code
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                }`}
              >
                {copiedCode === deal.code ? (
                  <>
                    <Check className="w-3 h-3" /> Applied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Apply Code
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
