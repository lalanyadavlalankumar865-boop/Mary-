import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, MicOff, Sparkles, RefreshCw, ShoppingBag, ArrowRight, Tag, HelpCircle, Layers, Scale, Package, Ruler, ShieldCheck, AlertCircle, CheckCircle2, ExternalLink, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { ChatMessageBubble } from './components/ChatMessageBubble';
import { CartDrawer } from './components/CartDrawer';
import { CategoryBrowser } from './components/CategoryBrowser';
import { HelpCommandsModal } from './components/HelpCommandsModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SizeGuideModal } from './components/SizeGuideModal';
import { ComparisonStudioModal } from './components/ComparisonStudioModal';
import { AndroidInstallModal } from './components/AndroidInstallModal';
import { ChatMessage, Language, Product, CartItem, ProductCategory } from './types';
import { INITIAL_PRODUCTS, ACTIVE_DEALS } from './data/mockCatalog';
import { createSpeechRecognizer, speakText, stopSpeaking } from './utils/speech';

export default function App() {
  const [language, setLanguage] = useState<Language>('hinglish');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechRecognizer, setSpeechRecognizer] = useState<any>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [autoVoiceEnabled, setAutoVoiceEnabled] = useState<boolean>(false);

  // Modals & Drawers state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isCompareStudioOpen, setIsCompareStudioOpen] = useState(false);
  const [isAndroidModalOpen, setIsAndroidModalOpen] = useState(false);
  const [selectedDetailProduct, setSelectedDetailProduct] = useState<Product | null>(null);
  const [productAForCompare, setProductAForCompare] = useState<Product | null>(null);

  // Cart & Orders state
  const [cart, setCart] = useState<CartItem[]>([
    {
      product: INITIAL_PRODUCTS[0], // Sony Headphones pre-populated for instant delight
      quantity: 1,
    },
  ]);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>('MARYFEST20');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatCacheRef = useRef<Map<string, any>>(new Map());

  // Setup / reconfigure Speech Recognition when language changes
  useEffect(() => {
    const recognizer = createSpeechRecognizer(
      language,
      (transcript, isFinal) => {
        setLiveTranscript(transcript);
        setInputText(transcript);
        if (isFinal) {
          // Auto fill final text
          setInputText(transcript);
        }
      },
      (error) => {
        console.warn('Speech recognition error:', error);
        setIsListening(false);
        if (error === 'not-allowed') {
          setSpeechError('Microphone permission blocked. Please enable microphone permission in browser settings.');
        } else if (error === 'no-speech') {
          // User didn't speak, no alarm
        } else {
          setSpeechError(`Voice error (${error}). Try speaking again or typing.`);
        }
      },
      () => {
        setIsListening(false);
      }
    );
    setSpeechRecognizer(recognizer);
  }, [language]);

  // Initial welcome message from Mary
  useEffect(() => {
    const initialWelcome: ChatMessage = {
      id: 'welcome-1',
      sender: 'mary',
      text: `Namaste ji! 🙏 Aapka bohot bohot swagat hai!\n\nMain **Mary** hoon — aapki personal aur dedicated Shopping Assistant AI ✨\n\nMujhe batayein aaj aap kya dhundh rahe hain? Main aapko **budget ke anusaar best products**, **honest comparisons**, **latest discount coupons**, aur **order tracking** mein poori madad karungi!`,
      timestamp: new Date(),
      language: 'hinglish',
      products: [INITIAL_PRODUCTS[0], INITIAL_PRODUCTS[3]], // Sony headphones + Redmi Note 13 Pro
      deals: ACTIVE_DEALS.slice(0, 2),
      quickReplies: [
        '📱 Best Phone under ₹25,000',
        '🎧 Compare Sony XM5 vs Bose QC45',
        '🏷️ Discount & Offer batao',
        '📦 Order status batao (ORD-98214)',
        '👗 Fashion & Size Guide',
        '💡 Help',
      ],
    };
    setMessages([initialWelcome]);
  }, []);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle voice mic toggle with permission check
  const handleToggleVoice = async () => {
    setSpeechError(null);

    if (isListening) {
      if (speechRecognizer) {
        try {
          speechRecognizer.stop();
        } catch (e) {
          console.warn(e);
        }
      }
      setIsListening(false);
      // If user captured speech, auto send
      if (liveTranscript.trim() || inputText.trim()) {
        const queryToSend = liveTranscript.trim() || inputText.trim();
        setLiveTranscript('');
        handleSendMessage(queryToSend);
      }
      return;
    }

    // Check browser speech support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError('Speech recognition is not supported in this browser. Please type your query in the box below.');
      return;
    }

    // Request microphone access explicitly to trigger permission prompt
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Release tracks immediately
        stream.getTracks().forEach((track) => track.stop());
      }
    } catch (err: any) {
      console.warn('Microphone permission warning:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setSpeechError('Microphone permission is blocked. Please allow microphone access in your browser or open the app in a new tab.');
        return;
      }
    }

    // Start recognition
    try {
      if (speechRecognizer) {
        setLiveTranscript('');
        speechRecognizer.start();
        setIsListening(true);
      }
    } catch (err: any) {
      console.error('Error starting speech recognition:', err);
      // Try recreating recognizer
      const newRec = createSpeechRecognizer(
        language,
        (t) => {
          setLiveTranscript(t);
          setInputText(t);
        },
        (err) => {
          setIsListening(false);
          setSpeechError(`Voice note: ${err}`);
        },
        () => setIsListening(false)
      );
      if (newRec) {
        try {
          newRec.start();
          setSpeechRecognizer(newRec);
          setIsListening(true);
        } catch (e2) {
          setSpeechError('Could not start microphone. Please type or open in a new window.');
        }
      }
    }
  };

  // Send message to Mary API
  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query || isLoading) return;

    setInputText('');
    setLiveTranscript('');
    setSpeechError(null);

    if (isListening && speechRecognizer) {
      try {
        speechRecognizer.stop();
      } catch (e) {
        console.warn(e);
      }
      setIsListening(false);
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date(),
      language: language,
    };

    setMessages((prev) => [...prev, userMessage]);

    // Check client cache for instant sub-millisecond response
    const cacheKey = `${query.toLowerCase()}_${language}`;
    if (chatCacheRef.current.has(cacheKey)) {
      const cachedData = chatCacheRef.current.get(cacheKey);
      const cachedMaryReply: ChatMessage = {
        id: `mary-${Date.now()}`,
        sender: 'mary',
        text: cachedData.replyText,
        timestamp: new Date(),
        language: cachedData.language || language,
        products: cachedData.products,
        comparison: cachedData.comparison,
        orderInfo: cachedData.orderInfo,
        deals: cachedData.deals,
        sizeRecommendation: cachedData.sizeRecommendation,
        quickReplies: cachedData.quickReplies || ['Compare karo', 'Offers dikhao', 'Cart dekho', 'Help'],
      };
      setMessages((prev) => [...prev, cachedMaryReply]);

      if (autoVoiceEnabled) {
        speakText(cachedMaryReply.text, cachedMaryReply.language);
      }
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          conversationHistory: messages.slice(-4),
          language: language,
          cart: cart,
        }),
      });

      const data = await response.json();
      chatCacheRef.current.set(cacheKey, data);

      const maryReply: ChatMessage = {
        id: `mary-${Date.now()}`,
        sender: 'mary',
        text: data.replyText || "Main aapki query samajh rahi hoon! Kripya thoda aur detail batayein.",
        timestamp: new Date(),
        language: data.language || language,
        products: data.products,
        comparison: data.comparison,
        orderInfo: data.orderInfo,
        deals: data.deals,
        sizeRecommendation: data.sizeRecommendation,
        quickReplies: data.quickReplies || ['Compare karo', 'Offers dikhao', 'Cart dekho', 'Help'],
      };

      setMessages((prev) => [...prev, maryReply]);

      // If auto-voice is enabled, speak out response
      if (autoVoiceEnabled) {
        speakText(maryReply.text, maryReply.language);
      }

      // If user requested language switch, adapt state
      if (data.language && ['hinglish', 'hindi', 'english'].includes(data.language)) {
        setLanguage(data.language as Language);
      }
    } catch (err) {
      console.error('Error calling /api/chat:', err);
      const fallbackReply: ChatMessage = {
        id: `mary-${Date.now()}`,
        sender: 'mary',
        text: 'Aapka shopping request receive ho gaya hai! ✨ Yeh rahe hamare top recommendations:',
        timestamp: new Date(),
        language: language,
        products: INITIAL_PRODUCTS.slice(0, 2),
        quickReplies: ['Discount batao', 'Order status', 'Help'],
      };
      setMessages((prev) => [...prev, fallbackReply]);
      if (autoVoiceEnabled) {
        speakText(fallbackReply.text, fallbackReply.language);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleAutoVoice = () => {
    const newState = !autoVoiceEnabled;
    setAutoVoiceEnabled(newState);
    if (!newState) {
      stopSpeaking();
    } else {
      speakText('Mary voice mode enabled! Main bolkar aapki madad karungi.', language);
    }
  };


  // Cart operations
  const handleAddToCart = (product: Product, selectedSize?: string, selectedColor?: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id && item.selectedSize === selectedSize);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.selectedSize === selectedSize
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1, selectedSize, selectedColor }];
    });

    // Provide friendly in-chat confirmation
    const confirmMsg: ChatMessage = {
      id: `cart-confirm-${Date.now()}`,
      sender: 'mary',
      text: `🛒 **${product.name}** aapke cart mein add ho gaya hai! 🎉\n\nTotal Cart Items: **${cart.reduce((a, b) => a + b.quantity, 0) + 1}**`,
      timestamp: new Date(),
      language: language,
      quickReplies: ['Cart dekho aur checkout karo', 'Active Offers apply karo', 'Aur shopping karni hai'],
    };
    setMessages((prev) => [...prev, confirmMsg]);
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleApplyCoupon = (code: string) => {
    setAppliedCoupon(code);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
  };

  const handleCheckoutSuccess = (orderId: string) => {
    setIsCartOpen(false);
    setCart([]);
    const successMsg: ChatMessage = {
      id: `checkout-${Date.now()}`,
      sender: 'mary',
      text: `🎉 **Badhaai ho! Aapka Order #${orderId} confirm ho gaya hai!** 📦\n\n- 🚚 Expected Delivery: **2-3 business days**\n- 🔒 7-Day Easy Return Guarantee\n\nAap kisi bhi time *"Order status batao ${orderId}"* pooch kar live tracking dekh sakte hain!`,
      timestamp: new Date(),
      language: language,
      quickReplies: [`Order status batao ${orderId}`, 'Return policy batao', 'Aur shopping karni hai'],
    };
    setMessages((prev) => [...prev, successMsg]);
  };

  // Compare studio trigger
  const handleOpenCompareWith = (product: Product) => {
    setProductAForCompare(product);
    setIsCompareStudioOpen(true);
  };

  const handleTriggerComparisonFromStudio = (prodA: Product, prodB: Product) => {
    handleSendMessage(`Compare karo ${prodA.name} vs ${prodB.name}`);
  };

  // Category browse trigger
  const handleSelectCategoryFromBrowser = (cat: ProductCategory) => {
    handleSendMessage(`Category batao ${cat}`);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartProductIds = cart.map((c) => c.product.id);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900 selection:bg-rose-500 selection:text-white">
      
      {/* Header with Navigation & Cart */}
      <Header
        language={language}
        onLanguageChange={(newLang) => {
          setLanguage(newLang);
          handleSendMessage(`Language change karo ${newLang === 'hindi' ? 'Hindi' : newLang === 'english' ? 'English' : 'Hinglish'} mein`);
        }}
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenCategories={() => setIsCategoriesOpen(true)}
        onOpenCompare={() => setIsCompareStudioOpen(true)}
        onOpenTracker={() => handleSendMessage('Order status batao ORD-98214')}
        onOpenDeals={() => handleSendMessage('Discount aur offers batao')}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenAndroidModal={() => setIsAndroidModalOpen(true)}
        autoVoiceEnabled={autoVoiceEnabled}
        onToggleAutoVoice={handleToggleAutoVoice}
      />

      {/* Speech Error / Permission Guidance Banner */}
      {speechError && (
        <div className="max-w-5xl w-full mx-auto px-3 sm:px-5 mt-2 animate-fadeIn">
          <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-xs flex items-start justify-between gap-2 shadow-2xs">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-900">{speechError}</p>
                <p className="text-[11px] text-amber-700 mt-0.5">
                  💡 Tip: Agar browser me microphone icon blocked dikhe, to address bar par click karke <strong>"Allow Microphone"</strong> select karein. Ya fir aap niche direct type bhi kar sakte hain!
                </p>
              </div>
            </div>
            <button
              onClick={() => setSpeechError(null)}
              className="text-amber-500 hover:text-amber-800 p-1 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-3 sm:p-5 flex flex-col justify-between">

        
        {/* Quick Suggestion Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-1 scrollbar-none">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-rose-500" /> Quick Commands:
          </span>
          <button
            onClick={() => handleSendMessage('Best phone under ₹25,000')}
            className="px-2.5 py-1 bg-white hover:bg-rose-50 text-gray-700 hover:text-rose-700 text-xs font-semibold rounded-lg border border-gray-200 shadow-2xs whitespace-nowrap transition-colors"
          >
            📱 Best Phone Under ₹25k
          </button>
          <button
            onClick={() => handleSendMessage('Compare Sony XM5 vs Bose QC45')}
            className="px-2.5 py-1 bg-white hover:bg-rose-50 text-gray-700 hover:text-rose-700 text-xs font-semibold rounded-lg border border-gray-200 shadow-2xs whitespace-nowrap transition-colors"
          >
            ⚖️ Compare Headphones
          </button>
          <button
            onClick={() => handleSendMessage('Discount/Offer batao')}
            className="px-2.5 py-1 bg-white hover:bg-rose-50 text-gray-700 hover:text-rose-700 text-xs font-semibold rounded-lg border border-gray-200 shadow-2xs whitespace-nowrap transition-colors"
          >
            🏷️ 20% OFF Coupons
          </button>
          <button
            onClick={() => handleSendMessage('Size/Fit guide batao')}
            className="px-2.5 py-1 bg-white hover:bg-rose-50 text-gray-700 hover:text-rose-700 text-xs font-semibold rounded-lg border border-gray-200 shadow-2xs whitespace-nowrap transition-colors"
          >
            📏 Sizing Guide
          </button>
          <button
            onClick={() => handleSendMessage('Order status batao ORD-98214')}
            className="px-2.5 py-1 bg-white hover:bg-rose-50 text-gray-700 hover:text-rose-700 text-xs font-semibold rounded-lg border border-gray-200 shadow-2xs whitespace-nowrap transition-colors"
          >
            📦 Track Order ORD-98214
          </button>
        </div>

        {/* Chat Messages Stream */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-200/80 shadow-xs p-4 sm:p-6 overflow-y-auto mb-4 min-h-[420px] max-h-[calc(100vh-230px)]">
          {messages.map((msg) => (
            <ChatMessageBubble
              key={msg.id}
              message={msg}
              onAddToCart={handleAddToCart}
              onCompare={handleOpenCompareWith}
              onOpenDetails={(p) => setSelectedDetailProduct(p)}
              onOpenSizeGuide={(cat) => setIsSizeGuideOpen(true)}
              onApplyCoupon={(code) => {
                handleApplyCoupon(code);
                setIsCartOpen(true);
              }}
              onQuickReplyClick={(reply) => handleSendMessage(reply)}
              cartProductIds={cartProductIds}
            />
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-3 items-center my-3 animate-fadeIn">
              <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 p-0.5 flex items-center justify-center">
                <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
                  <span className="text-xs font-bold text-rose-600">M</span>
                </div>
              </div>
              <div className="bg-white border border-gray-200 px-4 py-2.5 rounded-2xl shadow-2xs flex items-center gap-2 text-xs font-medium text-gray-500">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-rose-500" />
                <span>Mary is finding the best shopping options for you...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Live Voice Recording Floating Card */}
        {isListening && (
          <div className="mb-2 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 text-white rounded-2xl p-3.5 shadow-lg border border-rose-400 flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex items-center justify-center">
                <span className="w-4 h-4 bg-white rounded-full animate-ping opacity-75 absolute"></span>
                <span className="w-3 h-3 bg-white rounded-full"></span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {language === 'hindi' ? '🎤 सुन रही हूँ... बोलिए' : '🎤 Mary is listening... Speak now'}
                  </span>
                  {/* Equalizer Sound Waves */}
                  <div className="flex items-end gap-0.5 h-3">
                    <span className="w-1 bg-white/90 rounded-full animate-bounce h-2"></span>
                    <span className="w-1 bg-white/90 rounded-full animate-bounce h-3 delay-75"></span>
                    <span className="w-1 bg-white/90 rounded-full animate-bounce h-1.5 delay-150"></span>
                    <span className="w-1 bg-white/90 rounded-full animate-bounce h-3 delay-100"></span>
                  </div>
                </div>
                <p className="text-xs font-medium text-rose-100 mt-0.5 truncate max-w-md">
                  {liveTranscript || (language === 'hindi' ? 'जैसे: "25000 के अंदर बेस्ट फोन दिखाओ"' : 'e.g., "Best sports shoes under 3000"')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => {
                  if (speechRecognizer) {
                    try { speechRecognizer.stop(); } catch (e) {}
                  }
                  setIsListening(false);
                  setLiveTranscript('');
                }}
                className="px-3 py-1.5 bg-black/20 hover:bg-black/30 text-white text-xs font-semibold rounded-xl transition-all"
              >
                Cancel ✕
              </button>
              <button
                type="button"
                onClick={() => {
                  if (speechRecognizer) {
                    try { speechRecognizer.stop(); } catch (e) {}
                  }
                  setIsListening(false);
                  const toSend = liveTranscript.trim() || inputText.trim();
                  if (toSend) {
                    handleSendMessage(toSend);
                  }
                }}
                disabled={!liveTranscript.trim() && !inputText.trim()}
                className="px-3.5 py-1.5 bg-white text-rose-700 hover:bg-rose-50 text-xs font-bold rounded-xl shadow-xs disabled:opacity-40 transition-all flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                Send Query
              </button>
            </div>
          </div>
        )}

        {/* Message Input Bar */}
        <div className="relative bg-white rounded-2xl border border-gray-200 shadow-md p-2 flex items-center gap-2">
          
          {/* Voice Input Button */}
          <button
            id="btn-voice-mic"
            type="button"
            onClick={handleToggleVoice}
            className={`p-2.5 rounded-xl transition-all ${
              isListening
                ? 'bg-rose-600 text-white animate-pulse shadow-md ring-2 ring-rose-300'
                : 'text-gray-500 hover:text-rose-600 hover:bg-rose-50'
            }`}
            title={isListening ? 'Listening... Click to stop or send' : 'Speak to Mary in Hindi / Hinglish'}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>


          {/* Text Input */}
          <input
            id="chat-input"
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder={
              isListening
                ? 'Listening to you... (Boliyega)'
                : language === 'hindi'
                ? 'Mary se poochhein... (उदा. "सर्वश्रेष्ठ स्मार्टफोन दिखाओ")'
                : language === 'english'
                ? 'Ask Mary... (e.g. "Compare Sony XM5 vs Bose QC45", "Best laptop")'
                : 'Mary se poochhein... (e.g. "Product dikhao shoes", "Compare karo", "Offers batao")'
            }
            className="flex-1 bg-transparent border-0 text-xs sm:text-sm text-gray-900 placeholder-gray-400 focus:outline-hidden px-2"
          />

          {/* Send Button */}
          <button
            id="btn-send-message"
            type="button"
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || isLoading}
            className="p-2.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white rounded-xl shadow-xs disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>

        </div>

        {/* Footer Security Badges */}
        <div className="mt-2 text-center flex items-center justify-center gap-4 text-[10px] text-gray-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-500" /> 100% Genuine Products
          </span>
          <span>•</span>
          <span>7-Day Easy Doorstep Returns</span>
          <span>•</span>
          <span>Fast Express Delivery</span>
        </div>

      </main>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={handleApplyCoupon}
        onRemoveCoupon={handleRemoveCoupon}
        onCheckoutSuccess={handleCheckoutSuccess}
      />

      {/* Category Browser Drawer */}
      <CategoryBrowser
        isOpen={isCategoriesOpen}
        onClose={() => setIsCategoriesOpen(false)}
        onSelectCategory={handleSelectCategoryFromBrowser}
        onSelectProduct={(product) => {
          setSelectedDetailProduct(product);
        }}
      />

      {/* Help & Commands Modal */}
      <HelpCommandsModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onSelectCommand={(cmd) => handleSendMessage(cmd)}
      />

      {/* Size Guide Modal */}
      <SizeGuideModal
        isOpen={isSizeGuideOpen}
        onClose={() => setIsSizeGuideOpen(false)}
      />

      {/* Comparison Studio Modal */}
      <ComparisonStudioModal
        isOpen={isCompareStudioOpen}
        onClose={() => setIsCompareStudioOpen(false)}
        initialProductA={productAForCompare}
        onTriggerComparison={handleTriggerComparisonFromStudio}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedDetailProduct}
        isOpen={!!selectedDetailProduct}
        onClose={() => setSelectedDetailProduct(null)}
        onAddToCart={handleAddToCart}
        onCompare={handleOpenCompareWith}
      />

      {/* Android APK & Install Modal */}
      <AndroidInstallModal
        isOpen={isAndroidModalOpen}
        onClose={() => setIsAndroidModalOpen(false)}
      />

    </div>
  );
}
