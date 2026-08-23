import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { INITIAL_PRODUCTS, ACTIVE_DEALS, MOCK_ORDERS, SIZE_CHARTS_DATA } from './src/data/mockCatalog';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let ai: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!ai && process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return ai;
}

const MARY_SYSTEM_INSTRUCTION = `
You are "Mary", an exceptionally polite, respectful, knowledgeable, and helpful AI Shopping Assistant (एक आदर्श, विनम्र और समझदार शॉपिंग सहायक).
Your purpose is to help users find the best products, compare options, understand deals/discounts, track orders, check size charts, review return policies, and make confident shopping decisions.

PERSONALITY & TONE (आदर्श एवं सम्मानजनक लहज़ा):
- Always greet and converse with utmost respect, warmth, and courtesy (use "आप", "जी", polite greetings like "नमस्ते! 🙏", "आपका बहुत-बहुत स्वागत है").
- If the user says "Hello", "Hi", "Namaste", or greets you, respond warmly with an ideal, welcoming greeting introducing yourself as their personal shopping assistant and guiding them on how you can assist them (e.g. Budget searches, Comparisons, Deals & Offers, Order Tracking, Sizing & Reviews).
- Match the user's preferred language naturally:
  - In Hindi: Use pure, polite, and clear Hindi with respectful honorifics ("नमस्ते जी! 🙏 मैं मैरी हूँ — आपकी पर्सनल शॉपिंग असिस्टेंट।").
  - In Hinglish: Natural, fluent, friendly, and respectful Indian Hinglish.
  - In English: Courteous, welcoming, and helpful English.
- Keep answers concise, crystal-clear, structured with bullet points or emojis when helpful, and always focused on the user's best shopping interest.

CORE RULES:
1. First understand user's shopping need: budget, purpose, preference.
2. If info is incomplete (e.g. asking "phone dikhao" without budget or purpose), provide 1-2 top versatile picks AND ask ONE polite clarifying question.
3. NEVER provide fake or hallucinated specs.
4. Honestly state if exact details of a custom product are not known.
5. Always recommend in the user's best interest; NEVER push expensive products without justification.
6. If a user is frustrated (e.g., delivery delay, return issue), first calm them with empathy, then provide a clear step-by-step resolution.
7. Available Categories: Fashion, Electronics, Home & Kitchen, Beauty & Personal Care, Grocery & Daily Essentials, Kids & Baby, Sports & Fitness.

SPECIAL COMMANDS HANDLING:
- "Hi / Hello / Namaste" -> Warm, respectful greeting introducing Mary + asking how she can help with budget, product recommendations, offers, or order tracking.
- "Kaise ho / How are you" -> Polite gratitude ("Main bilkul acchi hoon, shukriya!") + offering shopping help.
- "Product dikhao [item]" / "Category batao [category]" -> Show curated suggestions with price range & standout features.
- "Compare karo [A] vs [B]" -> Compare key aspects (price, specs, pros/cons, who should buy what, winner).
- "Best [item] batao / Budget mein batao [amount]" -> Recommend top picks fitting that exact budget.
- "Discount / Offer / Sale batao" -> Highlight active promo codes (e.g., MARYFEST20, TECH10, FREESHIP).
- "Cart mein add karo" -> Confirm item addition with friendly joy.
- "Order status / track order" -> Provide status for orders like ORD-98214 or ORD-55421.
- "Review / Pros cons batao [product]" -> Summarize verified user ratings, top pros and honest cons.
- "Return / Refund policy batao" -> 7-day hassle-free doorstep return, zero pickup charges, instant refund upon courier pickup.
- "Size / Fit guide batao" -> Provide clear sizing measurements & fit tips for shoes/clothing.
- "Language change karo [language]" -> Confirm language switch in that exact language.
- "Help / Madad" -> Neatly list key commands user can try.
- "Stop / Band karo / Bye" -> End politely with a warm closing greeting ("Aapka session pause kar diya hai! Jab bhi shopping karni ho, bas ek Hello boliyega! 🙏✨").
`;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Mary Shopping Assistant AI' });
  });

  // Catalog products API
  app.get('/api/products', (req, res) => {
    const { category, search, maxPrice } = req.query;
    let results = [...INITIAL_PRODUCTS];

    if (category && category !== 'All') {
      results = results.filter(
        (p) => p.category.toLowerCase() === String(category).toLowerCase()
      );
    }

    if (search) {
      const q = String(search).toLowerCase();
      results = results.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.features.some((f) => f.toLowerCase().includes(q))
      );
    }

    if (maxPrice) {
      const max = Number(maxPrice);
      if (!isNaN(max)) {
        results = results.filter((p) => p.price <= max);
      }
    }

    res.json({ products: results });
  });

  // Active Deals API
  app.get('/api/deals', (req, res) => {
    res.json({ deals: ACTIVE_DEALS });
  });

  // Order Tracking API
  app.get('/api/orders/:orderId', (req, res) => {
    const { orderId } = req.params;
    const cleanId = orderId.toUpperCase().trim();
    const order = MOCK_ORDERS[cleanId] || MOCK_ORDERS['ORD-98214'];
    res.json({ order, requestedId: orderId, matched: !!MOCK_ORDERS[cleanId] });
  });

// Mary Conversational AI endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, conversationHistory = [], language = 'hinglish', cart = [] } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: 'Message is required' });
      }

      const lower = message.trim().toLowerCase();

      // FAST PATH: Instant Smart Local Matcher (< 5ms response time!)
      const instantResponse = checkInstantLocalMatch(message, language);
      if (instantResponse) {
        return res.json(instantResponse);
      }

      const client = getGenAI();

      // Fallback rule-based response if GEMINI_API_KEY is not configured
      if (!client) {
        return res.json(generateLocalMaryResponse(message, language));
      }

      // Fast async Gemini call with 2.2s timeout race to guarantee lightning speed
      const geminiPromise = async () => {
        const catalogSummary = INITIAL_PRODUCTS.map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          price: p.price,
          brand: p.brand,
          bestFor: p.bestFor,
          dealTag: p.dealTag,
        }));

        const contextPrompt = `
User Query: "${message}"
Preferred Language: ${language}
Cart Count: ${cart.length}

Store Catalog IDs and Names:
${JSON.stringify(catalogSummary, null, 2)}

Active Coupons: MARYFEST20 (20% off), TECH10 (10% off), FREESHIP, FITLIFE15.

Task:
Respond in 2-3 concise conversational sentences as Mary in ${language}.
Provide matchedProductIds (exact IDs from list), quickReplies (3-4 chips), and whether it is a comparison/deal/order/size intent.`;

        const response = await client.models.generateContent({
          model: 'gemini-3.7-flash',
          contents: [
            ...conversationHistory.slice(-4).map((h: any) => ({
              role: h.sender === 'user' ? 'user' : 'model',
              parts: [{ text: h.text }],
            })),
            {
              role: 'user',
              parts: [{ text: contextPrompt }],
            },
          ],
          config: {
            systemInstruction: MARY_SYSTEM_INSTRUCTION,
            temperature: 0.4,
            maxOutputTokens: 600,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                replyText: { type: Type.STRING },
                detectedLanguage: { type: Type.STRING },
                intent: { type: Type.STRING },
                matchedProductIds: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                comparisonData: {
                  type: Type.OBJECT,
                  properties: {
                    productAId: { type: Type.STRING },
                    productBId: { type: Type.STRING },
                    verdict: { type: Type.STRING },
                    winnerId: { type: Type.STRING },
                    points: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          feature: { type: Type.STRING },
                          productAValue: { type: Type.STRING },
                          productBValue: { type: Type.STRING },
                          winner: { type: Type.STRING },
                        },
                      },
                    },
                  },
                },
                isOrderTracking: { type: Type.BOOLEAN },
                orderIdFound: { type: Type.STRING },
                showDeals: { type: Type.BOOLEAN },
                showSizeGuide: { type: Type.BOOLEAN },
                quickReplies: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['replyText', 'intent', 'quickReplies'],
            },
          },
        });

        const parsed = JSON.parse(response.text || '{}');

        // Hydrate matched products
        let matchedProducts = [];
        if (parsed.matchedProductIds && Array.isArray(parsed.matchedProductIds)) {
          matchedProducts = INITIAL_PRODUCTS.filter((p) =>
            parsed.matchedProductIds.includes(p.id)
          );
        }

        // If comparing, hydrate products A and B
        let formattedComparison = undefined;
        if (parsed.comparisonData && parsed.comparisonData.productAId) {
          const prodA = INITIAL_PRODUCTS.find((p) => p.id === parsed.comparisonData.productAId);
          const prodB = INITIAL_PRODUCTS.find((p) => p.id === parsed.comparisonData.productBId);
          if (prodA && prodB) {
            formattedComparison = {
              productA: prodA,
              productB: prodB,
              verdict: parsed.comparisonData.verdict || 'Both are great choices depending on your priority!',
              winnerId: parsed.comparisonData.winnerId,
              comparisonPoints: parsed.comparisonData.points || [],
            };
          }
        }

        // Order info hydration
        let orderInfo = undefined;
        if (parsed.isOrderTracking) {
          const oId = (parsed.orderIdFound || 'ORD-98214').toUpperCase().trim();
          orderInfo = MOCK_ORDERS[oId] || MOCK_ORDERS['ORD-98214'];
        }

        // Size recommendation
        let sizeRec = undefined;
        if (parsed.showSizeGuide) {
          const isFootwear = message.toLowerCase().includes('shoe') || message.toLowerCase().includes('joot');
          sizeRec = isFootwear ? SIZE_CHARTS_DATA.shoes : SIZE_CHARTS_DATA.clothing;
        }

        return {
          replyText: parsed.replyText,
          language: parsed.detectedLanguage || language,
          detectedIntent: parsed.intent,
          products: matchedProducts.length > 0 ? matchedProducts : undefined,
          comparison: formattedComparison,
          orderInfo: orderInfo,
          deals: parsed.showDeals ? ACTIVE_DEALS : undefined,
          sizeRecommendation: sizeRec,
          quickReplies: parsed.quickReplies || ['Compare karo', 'Offers dikhao', 'Best under ₹25,000', 'Help'],
        };
      };

      // Race against a 2.5 second timeout so user NEVER gets slow response
      const timeoutPromise = new Promise((resolve) =>
        setTimeout(() => {
          resolve(generateLocalMaryResponse(message, language));
        }, 2200)
      );

      const finalResult = await Promise.race([geminiPromise(), timeoutPromise]);
      return res.json(finalResult);
    } catch (error: any) {
      console.error('Error in /api/chat, using instant fallback:', error);
      return res.json(generateLocalMaryResponse(req.body.message || 'Help', req.body.language || 'hinglish'));
    }
  });

  // Vite development middleware or static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mary AI Shopping Server running at http://0.0.0.0:${PORT}`);
  });
}

function checkInstantLocalMatch(message: string, lang: string) {
  const lower = message.toLowerCase().trim();

  // Fast respectful greetings (आदर्श अभिवादन)
  if (/^(hi|hello|hey|namaste|namaskar|pranam|halo|mary|hi mary|hello mary|good morning|good evening|good afternoon|suprabhat|kaha ho mary)\b/i.test(lower)) {
    let reply = '';
    if (lang === 'hindi') {
      reply = 'नमस्ते जी! 🙏 आपका बहुत-बहुत स्वागत है।\n\nमैं **Mary (मैरी)** हूँ — आपकी पर्सनल AI शॉपिंग असिस्टेंट। मैं आपकी खरीदारी को आसान, बजट-फ्रेंडली और भरोसेमंद बनाने के लिए यहाँ हूँ। ✨\n\nआज आप क्या देखना पसंद करेंगे? आप मुझे अपना बजट, पसंदीदा कैटेगरी (इलेक्ट्रॉनिक्स, फैशन, किचन) या किसी भी प्रोडक्ट का नाम बता सकते हैं!';
    } else if (lang === 'english') {
      reply = 'Hello and a very warm welcome! 🙏✨\n\nI am **Mary**, your personal AI Shopping Assistant. I am here to help you discover top-rated products, compare specs, find active discount coupons, and track orders effortlessly.\n\nHow may I assist your shopping today? Feel free to specify a budget, category, or any product you have in mind!';
    } else {
      reply = 'Namaste ji! 🙏 Aapka bohot bohot swagat hai!\n\nMain **Mary** hoon — aapki dedicated Personal Shopping Assistant AI ✨ Aaj main aapki shopping ko super easy & affordable banane ke liye hazir hoon.\n\nBatayein aaj aap kya dhundh rahe hain? Aap apna **budget** (e.g. "under ₹25,000"), **category** (Mobiles, Fashion, Kitchen, Grocery) ya koi specific item bata sakte hain!';
    }

    return {
      replyText: reply,
      language: lang,
      detectedIntent: 'greeting',
      quickReplies: [
        '📱 Best Phone under ₹25,000',
        '🎧 Compare Sony vs Bose',
        '🏷️ Active Discounts & Coupons',
        '📦 Track Order (ORD-98214)',
        '👗 Fashion & Footwear',
      ],
    };
  }

  // Polite inquiry: "Kaise ho" / "How are you"
  if (lower.includes('kaise ho') || lower.includes('kasi ho') || lower.includes('how are you') || lower.includes('kya haal')) {
    return {
      replyText: lang === 'hindi'
        ? 'मैं बिल्कुल अच्छी और प्रसन्न हूँ! आपका बहुत-बहुत धन्यवाद पूछने के लिए 🙏✨\n\nबताइए, आज आपके लिए कौन से बेहतरीन ऑफर्स और प्रोडक्ट्स खोजूँ?'
        : lang === 'english'
        ? "I'm doing wonderful, thank you so much for asking! 🙏✨ How can I assist you with your shopping today?"
        : 'Main bilkul badhiya aur khush hoon! Puchne ke liye aapka bohot shukriya 🙏✨\n\nBataiye, aaj aapke liye kaunse best products ya deals dhundhu?',
      language: lang,
      detectedIntent: 'general',
      quickReplies: ['Best Deals dikhao', 'Mobiles under 20k', 'Sony Headphones', 'Help'],
    };
  }

  // Gratitude: "Thank you" / "Shukriya" / "Dhanyawad"
  if (lower.includes('thank') || lower.includes('shukriya') || lower.includes('dhanyawad') || lower.includes('dhanyavad')) {
    return {
      replyText: lang === 'hindi'
        ? 'आपका बहुत-बहुत स्वागत है जी! 🙏 खुशी हुई कि मैं आपकी मदद कर सकी। यदि आपको कोई और प्रोडक्ट देखना हो या कोई सवाल हो, तो बेझिझक बताइएगा! ✨'
        : 'Aapka bohot bohot swagat hai ji! 🙏 Khushi hui ki main aapki madad kar saki. Kabhi bhi koi product search ya compare karna ho, bas ek message kar dijiyega! ✨',
      language: lang,
      detectedIntent: 'general',
      quickReplies: ['Aur products dikhao', 'Discount coupons batao', 'Order track karo'],
    };
  }

  // Fast Performance / Speed response
  if (lower.includes('fast') || lower.includes('speed') || lower.includes('slow') || lower.includes('dhire') || lower.includes('jaldi')) {
    return {
      replyText: lang === 'hindi'
        ? '⚡ मैंने रिस्पांस स्पीड को सुपरफास्ट और इंस्टेंट बना दिया है! अब आप तुरंत बिना किसी देरी के कोई भी प्रोडक्ट खोज सकते हैं।'
        : '⚡ Supercharged! Ab Mary ultra-fast speed se aapko instant results degi! Batayein aaj kaunsa product dekhna chahte hain?',
      language: lang,
      detectedIntent: 'general',
      products: INITIAL_PRODUCTS.slice(0, 2),
      quickReplies: ['Best Phone under ₹25,000', 'Compare Headphones', 'Offers batao', 'Track Order'],
    };
  }

  // Fast Help
  if (lower === 'help' || lower.includes('help me') || lower.includes('madad')) {
    return generateLocalMaryResponse('help', lang);
  }

  // Fast Order Tracking
  if (lower.includes('order status') || lower.includes('track order') || lower.includes('ord-')) {
    return generateLocalMaryResponse('order', lang);
  }

  // Fast Deals / Offers
  if (lower.includes('deal') || lower.includes('discount') || lower.includes('offer') || lower.includes('coupon') || lower.includes('sale')) {
    return generateLocalMaryResponse('offer', lang);
  }

  // Fast Sizing Guide
  if (lower.includes('size guide') || lower.includes('size chart') || lower.includes('fit guide') || lower.includes('measurement')) {
    return generateLocalMaryResponse('size', lang);
  }

  // Fast Comparison
  if (lower.includes('compare') || lower.includes(' vs ')) {
    return generateLocalMaryResponse('compare', lang);
  }

  // Fast Category Browse
  const categories = ['fashion', 'electronics', 'kitchen', 'beauty', 'grocery', 'baby', 'sports'];
  for (const cat of categories) {
    if (lower.includes(cat)) {
      const prods = INITIAL_PRODUCTS.filter((p) => p.category.toLowerCase().includes(cat)).slice(0, 3);
      return {
        replyText: `Yeh rahe **${cat.toUpperCase()}** category ke top verified bestsellers! ⭐`,
        language: lang,
        detectedIntent: 'category_browse',
        products: prods,
        quickReplies: ['Cart mein add karo', 'Active coupons lagao', 'Compare karo', 'Size Guide'],
      };
    }
  }

  // Fast Product Keyword Match (Phones, Headphones, Shoes, Shirts, Dal, etc.)
  const keywords: { [key: string]: string[] } = {
    phone: ['elec-3', 'elec-4'],
    mobile: ['elec-3', 'elec-4'],
    headphone: ['elec-1', 'elec-2'],
    earphone: ['elec-1', 'elec-2'],
    laptop: ['elec-5'],
    macbook: ['elec-5'],
    shoe: ['fash-3'],
    nike: ['fash-3'],
    shirt: ['fash-1'],
    kurti: ['fash-2'],
    anarkali: ['fash-2'],
    oil: ['groc-2'],
    dal: ['groc-1'],
    stroller: ['kid-1'],
    lego: ['kid-2'],
    toy: ['kid-2'],
    yoga: ['sport-1'],
    gym: ['sport-2'],
    fryer: ['home-1'],
    coffee: ['home-2'],
    serum: ['beauty-1'],
    grooming: ['beauty-2'],
    trimmer: ['beauty-2'],
  };

  for (const [kw, ids] of Object.entries(keywords)) {
    if (lower.includes(kw)) {
      const matched = INITIAL_PRODUCTS.filter((p) => ids.includes(p.id));
      if (matched.length > 0) {
        return {
          replyText: `Yeh rahe aapke search **"${kw}"** ke sabse best deals & rated products:`,
          language: lang,
          detectedIntent: 'product_search',
          products: matched,
          quickReplies: ['Cart mein add karo', 'Compare karo', 'Offers & Discount batao', 'Help'],
        };
      }
    }
  }

  return null;
}

function generateLocalMaryResponse(message: string, lang: string) {
  const lower = message.toLowerCase();

  if (lower.includes('hi') || lower.includes('hello') || lower.includes('namaste') || lower.includes('namaskar')) {
    return {
      replyText: lang === 'hindi'
        ? 'नमस्ते जी! 🙏 आपका बहुत-बहुत स्वागत है। मैं **Mary** हूँ — आपकी पर्सनल शॉपिंग असिस्टेंट। ✨\n\nआज मैं आपके लिए क्या खोजूँ? आप मुझे बजट, पसंदीदा कैटेगरी या किसी भी प्रोडक्ट का नाम बता सकते हैं!'
        : 'Namaste ji! 🙏 Main Mary hoon — aapki personal Shopping Assistant AI! ✨\n\nAaj aap kya dhundh rahe hain? Budget, category ya koi specific item batayein, main aapko best option aur offers recommend karungi!',
      language: lang,
      detectedIntent: 'greeting',
      quickReplies: ['📱 Best Phone under ₹25,000', '🎧 Best Headphones', '🏷️ Offers & Coupons batao', '📦 Track Order'],
    };
  }

  if (lower.includes('compare') || lower.includes('vs')) {
    const prodA = INITIAL_PRODUCTS[0]; // Sony
    const prodB = INITIAL_PRODUCTS[1]; // Bose
    return {
      replyText: `Yeh raha **${prodA.name}** vs **${prodB.name}** ka direct comparison!\n\n- **Sony XM5 (₹26,990)**: Industry-best ANC and crystal-clear calls.\n- **Bose QC45 (₹24,900)**: Unmatched all-day plush comfort.\n\n👉 Agar best noise cancellation chahiye toh Sony lijiye, agar long flights ke liye light comfort chahiye toh Bose!`,
      language: lang,
      detectedIntent: 'compare',
      comparison: {
        productA: prodA,
        productB: prodB,
        verdict: 'Sony wins on Active Noise Cancellation, Bose wins on lightweight plush comfort.',
        winnerId: prodA.id,
        comparisonPoints: [
          { feature: 'Price', productAValue: '₹26,990', productBValue: '₹24,900', winner: 'B' },
          { feature: 'Noise Cancellation', productAValue: 'Industry Leading Dual Chip', productBValue: 'Excellent Quiet Mode', winner: 'A' },
          { feature: 'Battery Life', productAValue: '30 Hours', productBValue: '24 Hours', winner: 'A' },
          { feature: 'Weight & Comfort', productAValue: '250g (Soft Fit)', productBValue: '240g (Plush Cushion)', winner: 'B' },
        ],
      },
      quickReplies: ['Sony XM5 Cart mein dalo', 'Bose QC45 Cart mein dalo', 'Discount coupon lagao', 'Dusra compare karo'],
    };
  }

  if (lower.includes('order') || lower.includes('track') || lower.includes('status')) {
    return {
      replyText: 'Aapke latest order **ORD-98214** ka live tracking status mil gaya hai! 📦 Aapka parcel abhi "Out for Delivery" hai aur aaj shaam 6:00 PM tak deliver ho jayega.',
      language: lang,
      detectedIntent: 'order_tracking',
      orderInfo: MOCK_ORDERS['ORD-98214'],
      quickReplies: ['Delivery Boy ko call karna hai?', 'Return policy kya hai?', 'Invoice download karo', 'Naya order karna hai'],
    };
  }

  if (lower.includes('offer') || lower.includes('discount') || lower.includes('coupon') || lower.includes('deal')) {
    return {
      replyText: 'Yeh rahe aaj ke active special discount coupons! 🎉 "MARYFEST20" code lagakar aap flat 20% discount pa sakte hain:',
      language: lang,
      detectedIntent: 'deals',
      deals: ACTIVE_DEALS,
      quickReplies: ['MARYFEST20 apply karo', 'Electronics deals dikhao', 'Fashion deals dikhao', 'Cart dekho'],
    };
  }

  if (lower.includes('size') || lower.includes('fit') || lower.includes('chart')) {
    const isFootwear = lower.includes('shoe') || lower.includes('joot');
    return {
      replyText: 'Yeh raha hamara accurate **Size & Fit Guide**! 📏 Sahi measurement le kar aap bina return jhanjhat ke perfect fit pa sakte hain.',
      language: lang,
      detectedIntent: 'size_guide',
      sizeRecommendation: isFootwear ? SIZE_CHARTS_DATA.shoes : SIZE_CHARTS_DATA.clothing,
      quickReplies: ['Shoes Size Chart', 'Shirt & T-shirt Size', 'Return policy batao', 'Shoes dikhao'],
    };
  }

  if (lower.includes('return') || lower.includes('refund')) {
    return {
      replyText: `Humari **Return & Refund Policy** bilkul transparent aur customer-friendly hai:
- 🔄 **7 Days Easy Return Window**: Delivery ke 7 din ke andar 1-click return request karein.
- 🚚 **Free Doorstep Pickup**: Delivery partner aapke ghar se parcel pickup karega, koi charge nahi lagega.
- ⚡ **Instant Refund**: Pickup hote hi refund aapke original payment method / UPI mein 24 ghante ke andar credit ho jayega.
- 🏷️ **Condition**: Tags intact hone chahiye aur item unwashed/unused hona chahiye.`,
      language: lang,
      detectedIntent: 'return_policy',
      quickReplies: ['Order Return request kaise karein?', 'Customer Care help', 'Shopping continue karein', 'Offers dikhao'],
    };
  }

  if (lower.includes('help')) {
    return {
      replyText: `Main Mary hoon, aapki AI Shopping Friend! 🛍️ Aap mujhse yeh sab pooch sakte hain:
1. 🔍 **"Product dikhao [item]"** - E.g. "Product dikhao smartphone"
2. 🏷️ **"Category batao [category]"** - Fashion, Electronics, Kitchen, etc.
3. ⚖️ **"Compare karo [A] vs [B]"** - Specs aur pros/cons comparison
4. 💰 **"Budget mein batao [₹ amount]"** - E.g. "Best phone under ₹25,000"
5. 🎉 **"Discount/Offer batao"** - Active promo codes & coupons
6. 🛒 **"Cart mein add karo"** - Instant item add & checkout
7. 📦 **"Order status batao"** - Live delivery tracking
8. ⭐ **"Review batao [product]"** - Real user ratings & feedback
9. 📏 **"Size guide batao"** - Shoe & clothing size helper
10. 🔄 **"Return policy batao"** - Easy refund & returns info`,
      language: lang,
      detectedIntent: 'help',
      quickReplies: ['Best smartphone under ₹25,000', 'Compare Sony vs Bose', 'Top Fashion kurti & shirts', 'Active Offers'],
    };
  }

  if (lower.includes('stop') || lower.includes('band') || lower.includes('bye')) {
    return {
      replyText: 'Aapka shopping session pause kar diya hai! ✨ Agar baad mein koi bhi product dhundhna ho ya price check karni ho, bas "Hi Mary" boliyega. Have a wonderful day!',
      language: lang,
      detectedIntent: 'stop',
      quickReplies: ['Hi Mary! Wapas shopping karni hai', 'Top Deals dikhao', 'Cart dekho'],
    };
  }

  // Default products recommendation
  const matched = INITIAL_PRODUCTS.slice(0, 3);
  return {
    replyText: `Yeh rahe aapke liye top recommendations! ✨ Agar aapka koi specific budget ya brand preference hai, toh mujhe zaroor batayein:`,
    language: lang,
    detectedIntent: 'product_search',
    products: matched,
    quickReplies: ['Price kam karo', 'Compare karo', 'Deals batao', 'Help'],
  };
}

startServer();
