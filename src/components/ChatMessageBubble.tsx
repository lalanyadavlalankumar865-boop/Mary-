import React, { useState } from 'react';
import { Volume2, VolumeX, Sparkles, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage, Product } from '../types';
import { ProductCard } from './ProductCard';
import { ComparisonView } from './ComparisonView';
import { OrderTrackerView } from './OrderTrackerView';
import { DealsView } from './DealsView';
import { speakText, stopSpeaking } from '../utils/speech';

interface ChatMessageBubbleProps {
  message: ChatMessage;
  onAddToCart: (product: Product, size?: string) => void;
  onCompare: (product: Product) => void;
  onOpenDetails: (product: Product) => void;
  onOpenSizeGuide: (category: string) => void;
  onApplyCoupon: (code: string) => void;
  onQuickReplyClick: (replyText: string) => void;
  cartProductIds: string[];
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  message,
  onAddToCart,
  onCompare,
  onOpenDetails,
  onOpenSizeGuide,
  onApplyCoupon,
  onQuickReplyClick,
  cartProductIds,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const isMary = message.sender === 'mary';

  const handleToggleAudio = () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      speakText(message.text, message.language || 'hinglish', () => {
        setIsPlayingAudio(false);
      });
    }
  };

  return (
    <div
      id={`chat-msg-${message.id}`}
      className={`flex gap-2.5 sm:gap-3.5 my-3 animate-fadeIn ${
        isMary ? 'justify-start' : 'justify-end'
      }`}
    >
      {/* Mary Avatar */}
      {isMary && (
        <div className="shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 p-0.5 shadow-sm mt-1 flex items-center justify-center">
          <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
            <span className="text-sm sm:text-base font-extrabold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
              M
            </span>
          </div>
        </div>
      )}

      <div className={`max-w-[92%] sm:max-w-2xl flex flex-col ${isMary ? 'items-start' : 'items-end'}`}>
        
        {/* Message Bubble */}
        <div
          className={`relative px-4 py-3 sm:px-4.5 sm:py-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs text-left ${
            isMary
              ? 'bg-white border border-gray-150 text-gray-800 rounded-tl-sm'
              : 'bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-tr-sm'
          }`}
        >
          {/* Markdown Content */}
          <div className={`prose-sm max-w-none ${isMary ? 'text-gray-800' : 'text-white'}`}>
            <ReactMarkdown
              components={{
                p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
                strong: ({ children }) => (
                  <strong className={isMary ? 'font-bold text-gray-900' : 'font-bold text-white'}>
                    {children}
                  </strong>
                ),
                ul: ({ children }) => <ul className="list-disc pl-4 space-y-1 my-1.5">{children}</ul>,
                li: ({ children }) => <li className="last:mb-0">{children}</li>,
              }}
            >
              {message.text}
            </ReactMarkdown>
          </div>

          {/* Mary Voice Button & Timestamp */}
          {isMary && (
            <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-gray-100/80 text-[10px] text-gray-400">
              <button
                type="button"
                onClick={handleToggleAudio}
                className="flex items-center gap-1 text-gray-500 hover:text-rose-600 font-semibold transition-colors"
                title="Listen to Mary"
              >
                {isPlayingAudio ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
                    <span className="text-rose-600">Stop Voice</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Listen</span>
                  </>
                )}
              </button>

              <span>{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          )}
        </div>

        {/* Dynamic Products Grid inside Chat */}
        {message.products && message.products.length > 0 && (
          <div className="w-full mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {message.products.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                onAddToCart={onAddToCart}
                onCompare={onCompare}
                onOpenDetails={onOpenDetails}
                onOpenSizeGuide={onOpenSizeGuide}
                isInCart={cartProductIds.includes(prod.id)}
              />
            ))}
          </div>
        )}

        {/* Dynamic Comparison Matrix */}
        {message.comparison && (
          <div className="w-full">
            <ComparisonView
              comparison={message.comparison}
              onAddToCart={onAddToCart}
            />
          </div>
        )}

        {/* Dynamic Order Tracker Card */}
        {message.orderInfo && (
          <div className="w-full">
            <OrderTrackerView
              orderInfo={message.orderInfo}
              onHelpRequest={(issue) => onQuickReplyClick(issue)}
            />
          </div>
        )}

        {/* Dynamic Deals Card */}
        {message.deals && message.deals.length > 0 && (
          <div className="w-full">
            <DealsView
              deals={message.deals}
              onApplyCoupon={onApplyCoupon}
            />
          </div>
        )}

        {/* Dynamic Quick Reply Suggestions */}
        {message.quickReplies && message.quickReplies.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {message.quickReplies.map((reply, rIdx) => (
              <button
                key={rIdx}
                onClick={() => onQuickReplyClick(reply)}
                className="px-2.5 py-1 bg-white hover:bg-rose-50 text-gray-700 hover:text-rose-700 text-xs font-semibold rounded-full border border-gray-200 hover:border-rose-300 shadow-2xs transition-all active:scale-95 flex items-center gap-1"
              >
                <Sparkles className="w-2.5 h-2.5 text-rose-500" />
                {reply}
              </button>
            ))}
          </div>
        )}

      </div>

      {/* User Avatar */}
      {!isMary && (
        <div className="shrink-0 w-8 h-8 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center mt-1">
          <User className="w-4 h-4" />
        </div>
      )}
    </div>
  );
};
