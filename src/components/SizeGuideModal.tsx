import React, { useState } from 'react';
import { Ruler, X, Check, HelpCircle } from 'lucide-react';
import { SIZE_CHARTS_DATA } from '../data/mockCatalog';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: string;
}

export const SizeGuideModal: React.FC<SizeGuideModalProps> = ({
  isOpen,
  onClose,
  initialCategory = 'clothing',
}) => {
  const [activeTab, setActiveTab] = useState<'clothing' | 'shoes'>(
    initialCategory.toLowerCase().includes('shoe') || initialCategory.toLowerCase().includes('foot')
      ? 'shoes'
      : 'clothing'
  );

  const [measurementInput, setMeasurementInput] = useState<string>('');
  const [calcResult, setCalcResult] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentData = activeTab === 'shoes' ? SIZE_CHARTS_DATA.shoes : SIZE_CHARTS_DATA.clothing;

  const handleCalculate = () => {
    const val = parseFloat(measurementInput);
    if (isNaN(val)) return;

    if (activeTab === 'clothing') {
      if (val < 38) setCalcResult('Recommended Size: S (38)');
      else if (val <= 40) setCalcResult('Recommended Size: M (40)');
      else if (val <= 42) setCalcResult('Recommended Size: L (42)');
      else if (val <= 44) setCalcResult('Recommended Size: XL (44)');
      else setCalcResult('Recommended Size: XXL (46)');
    } else {
      if (val < 26) setCalcResult('Recommended Size: UK 7 (EU 41)');
      else if (val <= 27) setCalcResult('Recommended Size: UK 8 (EU 42.5)');
      else if (val <= 28) setCalcResult('Recommended Size: UK 9 (EU 44)');
      else if (val <= 29) setCalcResult('Recommended Size: UK 10 (EU 45)');
      else setCalcResult('Recommended Size: UK 11 (EU 46)');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-gray-150 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-gray-100 bg-rose-50/40">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-rose-100 text-rose-600 rounded-xl">
              <Ruler className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Mary's Size & Fit Guide</h3>
              <p className="text-xs text-gray-500">Accurate sizing chart & fit advisor</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-gray-150 px-4 pt-2 gap-2 bg-gray-50/50">
          <button
            onClick={() => {
              setActiveTab('clothing');
              setCalcResult(null);
            }}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-semibold transition-all border-b-2 ${
              activeTab === 'clothing'
                ? 'border-rose-600 text-rose-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            👕 Clothing (Shirts & Tops)
          </button>
          <button
            onClick={() => {
              setActiveTab('shoes');
              setCalcResult(null);
            }}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-semibold transition-all border-b-2 ${
              activeTab === 'shoes'
                ? 'border-rose-600 text-rose-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            👟 Shoes & Footwear
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-left">
          
          {/* Quick Fit Tip from Mary */}
          <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 text-xs text-rose-950 flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Mary's Fit Advice:</span>
              <p className="mt-0.5 text-rose-900">{currentData.fitTip}</p>
            </div>
          </div>

          {/* Sizing Calculator */}
          <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-200">
            <label className="block text-xs font-bold text-gray-700 mb-1">
              {activeTab === 'clothing' ? 'Enter your Chest Size in Inches (e.g. 40):' : 'Enter Foot Length in CM (e.g. 26.5):'}
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={measurementInput}
                onChange={(e) => setMeasurementInput(e.target.value)}
                placeholder={activeTab === 'clothing' ? '40' : '26.5'}
                className="flex-1 px-3 py-1.5 text-xs bg-white border border-gray-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-rose-500"
              />
              <button
                onClick={handleCalculate}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition-colors"
              >
                Find Size
              </button>
            </div>
            {calcResult && (
              <div className="mt-2.5 p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                <Check className="w-4 h-4 text-emerald-600" />
                {calcResult}
              </div>
            )}
          </div>

          {/* Standard Sizing Table */}
          <div>
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Standard Measurement Chart
            </h4>
            <div className="border border-gray-200 rounded-xl overflow-hidden text-xs">
              <div className="grid grid-cols-3 bg-gray-100/80 px-3 py-2 font-bold text-gray-700">
                <span>Standard Size</span>
                <span>Measurement</span>
                <span>Equivalent Fit</span>
              </div>
              <div className="divide-y divide-gray-100">
                {currentData.sizeChart.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-3 px-3 py-2 text-gray-600 hover:bg-rose-50/30">
                    <span className="font-bold text-gray-900">{row.size}</span>
                    <span>{row.chestOrFootCm}</span>
                    <span className="text-gray-500">{row.waistOrUsSize}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-900 hover:bg-black text-white text-xs font-semibold rounded-xl transition-colors"
          >
            Got it, thanks!
          </button>
        </div>

      </div>
    </div>
  );
};
