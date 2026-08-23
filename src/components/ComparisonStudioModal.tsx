import React, { useState } from 'react';
import { X, Scale, Sparkles, ArrowRight, Check } from 'lucide-react';
import { Product } from '../types';
import { INITIAL_PRODUCTS } from '../data/mockCatalog';

interface ComparisonStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProductA?: Product | null;
  onTriggerComparison: (productA: Product, productB: Product) => void;
}

export const ComparisonStudioModal: React.FC<ComparisonStudioModalProps> = ({
  isOpen,
  onClose,
  initialProductA,
  onTriggerComparison,
}) => {
  const [selectedA, setSelectedA] = useState<Product>(initialProductA || INITIAL_PRODUCTS[0]);
  const [selectedB, setSelectedB] = useState<Product>(INITIAL_PRODUCTS[1]);

  if (!isOpen) return null;

  const handleStartComparison = () => {
    onTriggerComparison(selectedA, selectedB);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-150 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-gray-150 bg-indigo-50/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Mary's Comparison Studio</h3>
              <p className="text-xs text-gray-500">Pick any two products for instant AI spec & value comparison</p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 text-left">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Slot A */}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <label className="block text-xs font-bold text-gray-700 mb-2">First Product (A):</label>
              <select
                value={selectedA.id}
                onChange={(e) => {
                  const p = INITIAL_PRODUCTS.find((x) => x.id === e.target.value);
                  if (p) setSelectedA(p);
                }}
                className="w-full p-2 bg-white border border-gray-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              >
                {INITIAL_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (₹{p.price.toLocaleString('en-IN')})
                  </option>
                ))}
              </select>

              <div className="mt-3 flex items-center gap-3 bg-white p-2.5 rounded-lg border border-gray-150">
                <img
                  src={selectedA.image}
                  alt={selectedA.name}
                  className="w-14 h-14 object-cover rounded-lg"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1">
                  <h5 className="text-xs font-bold text-gray-900 truncate">{selectedA.name}</h5>
                  <p className="text-xs font-extrabold text-indigo-600 mt-0.5">₹{selectedA.price.toLocaleString('en-IN')}</p>
                </div>
              </div>
            </div>

            {/* Slot B */}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <label className="block text-xs font-bold text-gray-700 mb-2">Second Product (B):</label>
              <select
                value={selectedB.id}
                onChange={(e) => {
                  const p = INITIAL_PRODUCTS.find((x) => x.id === e.target.value);
                  if (p) setSelectedB(p);
                }}
                className="w-full p-2 bg-white border border-gray-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              >
                {INITIAL_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (₹{p.price.toLocaleString('en-IN')})
                  </option>
                ))}
              </select>

              <div className="mt-3 flex items-center gap-3 bg-white p-2.5 rounded-lg border border-gray-150">
                <img
                  src={selectedB.image}
                  alt={selectedB.name}
                  className="w-14 h-14 object-cover rounded-lg"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1">
                  <h5 className="text-xs font-bold text-gray-900 truncate">{selectedB.name}</h5>
                  <p className="text-xs font-extrabold text-indigo-600 mt-0.5">₹{selectedB.price.toLocaleString('en-IN')}</p>
                </div>
              </div>
            </div>

          </div>

          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 text-xs text-indigo-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>Mary will provide an honest comparison of battery, display, durability, value-for-money and pros/cons.</span>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-150 bg-gray-50 flex items-center justify-between">
          <button onClick={onClose} className="text-xs font-semibold text-gray-500 hover:text-gray-800">
            Cancel
          </button>

          <button
            onClick={handleStartComparison}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
          >
            Compare with Mary <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
