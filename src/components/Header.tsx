import React from 'react';
import { ShoppingBag, Sparkles, HelpCircle, Tag, Scale, Package, Layers, Globe, Volume2, VolumeX, Smartphone } from 'lucide-react';
import { Language } from '../types';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenCategories: () => void;
  onOpenCompare: () => void;
  onOpenTracker: () => void;
  onOpenDeals: () => void;
  onOpenHelp: () => void;
  onOpenAndroidModal?: () => void;
  autoVoiceEnabled?: boolean;
  onToggleAutoVoice?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  cartCount,
  onOpenCart,
  onOpenCategories,
  onOpenCompare,
  onOpenTracker,
  onOpenDeals,
  onOpenHelp,
  onOpenAndroidModal,
  autoVoiceEnabled = false,
  onToggleAutoVoice,
}) => {
  return (
    <header id="app-header" className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-rose-100 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          
          {/* Logo & Mary Persona Info */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-rose-500 via-pink-500 to-amber-400 p-0.5 shadow-md flex items-center justify-center">
                <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center overflow-hidden">
                  <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
                    M
                  </span>
                </div>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping opacity-75"></span>
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-gray-900 tracking-tight flex items-center gap-1.5">
                  Mary
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-600 border border-rose-200">
                    <Sparkles className="w-2.5 h-2.5 mr-0.5" /> AI Shopping Assistant
                  </span>
                </h1>
              </div>
              <p className="text-xs text-gray-500 hidden sm:block">
                Aapki friendly & smart shopping guide ✨
              </p>
            </div>
          </div>

          {/* Quick Nav Tools */}
          <div className="hidden md:flex items-center gap-1">
            <button
              id="btn-nav-categories"
              onClick={onOpenCategories}
              className="px-3 py-1.5 text-xs font-medium text-gray-700 hover:text-rose-600 hover:bg-rose-50/70 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-rose-500" />
              Categories
            </button>

            <button
              id="btn-nav-compare"
              onClick={onOpenCompare}
              className="px-3 py-1.5 text-xs font-medium text-gray-700 hover:text-rose-600 hover:bg-rose-50/70 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Scale className="w-3.5 h-3.5 text-indigo-500" />
              Compare Studio
            </button>

            <button
              id="btn-nav-deals"
              onClick={onOpenDeals}
              className="px-3 py-1.5 text-xs font-medium text-gray-700 hover:text-rose-600 hover:bg-rose-50/70 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Tag className="w-3.5 h-3.5 text-amber-500" />
              Deals & Coupons
            </button>

            <button
              id="btn-nav-tracker"
              onClick={onOpenTracker}
              className="px-3 py-1.5 text-xs font-medium text-gray-700 hover:text-rose-600 hover:bg-rose-50/70 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Package className="w-3.5 h-3.5 text-emerald-500" />
              Track Order
            </button>
          </div>

          {/* Language Selector, Voice Toggle & Cart Action */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Auto Voice Toggle */}
            {onToggleAutoVoice && (
              <button
                id="btn-auto-voice"
                onClick={onToggleAutoVoice}
                className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                  autoVoiceEnabled
                    ? 'bg-rose-50 border-rose-300 text-rose-700 shadow-2xs'
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
                title={autoVoiceEnabled ? 'Mary Voice: ON (Click to mute)' : 'Mary Voice: OFF (Click to enable audio reading)'}
              >
                {autoVoiceEnabled ? (
                  <>
                    <Volume2 className="w-4 h-4 text-rose-600 animate-pulse" />
                    <span className="hidden lg:inline">Voice ON</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4 text-gray-400" />
                    <span className="hidden lg:inline">Voice OFF</span>
                  </>
                )}
              </button>
            )}

            {/* Language Switcher */}
            <div className="relative inline-flex items-center bg-gray-100/80 p-0.5 rounded-xl border border-gray-200 text-xs">
              <Globe className="w-3 h-3 text-gray-500 ml-1.5 mr-0.5" />
              <button
                id="lang-hinglish-btn"
                onClick={() => onLanguageChange('hinglish')}
                className={`px-2 py-1 rounded-lg font-medium transition-all ${
                  language === 'hinglish'
                    ? 'bg-white text-rose-600 shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                title="Hinglish (Hindi + English)"
              >
                Hinglish
              </button>
              <button
                id="lang-hindi-btn"
                onClick={() => onLanguageChange('hindi')}
                className={`px-2 py-1 rounded-lg font-medium transition-all ${
                  language === 'hindi'
                    ? 'bg-white text-rose-600 shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                title="हिन्दी"
              >
                हिन्दी
              </button>
              <button
                id="lang-english-btn"
                onClick={() => onLanguageChange('english')}
                className={`px-2 py-1 rounded-lg font-medium transition-all ${
                  language === 'english'
                    ? 'bg-white text-rose-600 shadow-xs font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                title="English"
              >
                English
              </button>
            </div>

            {/* Install Android App / APK Button */}
            {onOpenAndroidModal && (
              <button
                id="btn-header-install-apk"
                onClick={onOpenAndroidModal}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 rounded-xl text-xs font-bold transition-all shadow-2xs"
                title="Download APK / Install on Android"
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                <span>APK / Install</span>
              </button>
            )}

            {/* Help Button */}
            <button
              id="header-help-btn"
              onClick={onOpenHelp}
              className="p-2 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
              title="Shopping Commands & Help"
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            {/* Cart Button */}
            <button
              id="header-cart-btn"
              onClick={onOpenCart}
              className="relative flex items-center gap-2 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-xs hover:shadow-md transition-all active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="bg-amber-400 text-gray-900 text-[11px] font-extrabold px-1.5 py-0.2 rounded-full min-w-[18px] text-center shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};

