import React from 'react';
import { HelpCircle, X, Sparkles, MessageSquare, Tag, Scale, Package, Ruler, RefreshCw, Languages, ArrowRight } from 'lucide-react';

interface HelpCommandsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCommand: (command: string) => void;
}

const COMMAND_LIST = [
  {
    category: 'Greetings & Essentials',
    icon: Sparkles,
    commands: [
      { cmd: 'Hi / Hello', desc: 'Warm greeting & Mary asks "Aaj kya dhundh rahe hain?"', sample: 'Hi Mary! Aaj kya best deals hain?' },
      { cmd: 'Help', desc: 'Lists all features & shopping capabilities', sample: 'Help - mujhe saare shopping commands dikhao' },
      { cmd: 'Stop / Band karo', desc: 'Politely ends or pauses shopping session', sample: 'Stop shopping session for now' },
    ],
  },
  {
    category: 'Product Discovery & Recommendations',
    icon: MessageSquare,
    commands: [
      { cmd: 'Product dikhao [item]', desc: 'Shows curated product suggestions with specs & price', sample: 'Product dikhao ANC headphones' },
      { cmd: 'Category batao [category]', desc: 'Explores top items in any of 7 supported categories', sample: 'Category batao Fashion' },
      { cmd: 'Best [category] batao', desc: 'Recommends top rated value picks', sample: 'Best smartphone batao' },
      { cmd: 'Budget mein batao [amount]', desc: 'Finds top matching options within exact budget', sample: 'Best phone under ₹25,000 budget mein batao' },
    ],
  },
  {
    category: 'Comparison & Reviews',
    icon: Scale,
    commands: [
      { cmd: 'Compare karo [A] vs [B]', desc: 'Side-by-side spec, price, pros & cons comparison with Mary’s verdict', sample: 'Compare karo Sony XM5 vs Bose QC45' },
      { cmd: 'Review batao [product]', desc: 'Honest summary of verified user ratings, pros & cons', sample: 'Review batao MacBook Air M2' },
    ],
  },
  {
    category: 'Offers, Sizing & Cart',
    icon: Tag,
    commands: [
      { cmd: 'Discount / Offer batao', desc: 'Shows active promo coupons (e.g. MARYFEST20, TECH10)', sample: 'Active discount aur offer batao' },
      { cmd: 'Cart mein add karo', desc: 'Adds desired item into interactive shopping cart', sample: 'Sony XM5 Cart mein add karo' },
      { cmd: 'Size / Fit guide batao', desc: 'Interactive sizing measurement helper for shoes & apparel', sample: 'Size guide batao for shoes and shirts' },
    ],
  },
  {
    category: 'Orders & Policy Support',
    icon: Package,
    commands: [
      { cmd: 'Order status batao', desc: 'Live timeline tracking for your orders (e.g. ORD-98214)', sample: 'Order status batao ORD-98214' },
      { cmd: 'Return / Refund policy batao', desc: 'Explains 7-day hassle-free doorstep return & refund terms', sample: 'Return aur refund policy batao' },
      { cmd: 'Language change karo [language]', desc: 'Switches effortlessly between Hindi, Hinglish & English', sample: 'Language change karo Hindi mein' },
    ],
  },
];

export const HelpCommandsModal: React.FC<HelpCommandsModalProps> = ({
  isOpen,
  onClose,
  onSelectCommand,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-150 overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-gray-150 bg-rose-50/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-100 text-rose-600 rounded-xl">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">Mary Shopping Assistant — Supported Commands</h3>
              <p className="text-xs text-gray-500">Click any command to try it instantly!</p>
            </div>
          </div>

          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Command Categories */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5 text-left">
          {COMMAND_LIST.map((group, idx) => (
            <div key={idx} className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 uppercase tracking-wider">
                <group.icon className="w-3.5 h-3.5 text-rose-500" />
                <span>{group.category}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {group.commands.map((cmdItem, cIdx) => (
                  <div
                    key={cIdx}
                    onClick={() => {
                      onSelectCommand(cmdItem.sample);
                      onClose();
                    }}
                    className="p-3 bg-gray-50/70 hover:bg-rose-50/60 border border-gray-200 hover:border-rose-300 rounded-xl cursor-pointer transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold text-gray-900 group-hover:text-rose-600">
                        <span>{cmdItem.cmd}</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1 leading-snug">{cmdItem.desc}</p>
                    </div>

                    <div className="mt-2 pt-1.5 border-t border-gray-200/60 text-[10px] text-rose-700 font-medium truncate">
                      💡 Try: "{cmdItem.sample}"
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-150 bg-gray-50 flex items-center justify-between">
          <p className="text-xs text-gray-500">Mary understands Hindi, English & Hinglish naturally.</p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-900 hover:bg-black text-white text-xs font-semibold rounded-xl"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
