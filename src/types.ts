export type Language = 'hinglish' | 'hindi' | 'english';

export type ProductCategory = 
  | 'Fashion'
  | 'Electronics'
  | 'Home & Kitchen'
  | 'Beauty & Personal Care'
  | 'Grocery & Daily Essentials'
  | 'Kids & Baby'
  | 'Sports & Fitness';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  subCategory?: string;
  price: number;
  originalPrice: number;
  discountPercentage: number;
  rating: number;
  reviewCount: number;
  image: string;
  description: string;
  features: string[];
  pros: string[];
  cons: string[];
  inStock: boolean;
  stockCount?: number;
  brand: string;
  sizes?: string[];
  colors?: string[];
  specs?: Record<string, string>;
  bestFor?: string;
  dealTag?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface ComparisonData {
  productA: Product;
  productB: Product;
  verdict: string;
  winnerId?: string;
  comparisonPoints: {
    feature: string;
    productAValue: string;
    productBValue: string;
    winner?: 'A' | 'B' | 'TIE';
  }[];
}

export interface OrderTrackingInfo {
  orderId: string;
  customerName: string;
  productName: string;
  productImage: string;
  orderDate: string;
  expectedDelivery: string;
  currentStatus: 'Placed' | 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Delayed';
  carrier: string;
  trackingNumber: string;
  steps: {
    title: string;
    date: string;
    time: string;
    completed: boolean;
    current?: boolean;
    description: string;
  }[];
  isFrustratedUserHelpAvailable?: boolean;
}

export interface SizeRecommendation {
  category: 'Shoes' | 'Clothing (Tops/Shirts)' | 'Clothing (Jeans/Bottoms)';
  userMeasurement: string;
  recommendedSize: string;
  fitTip: string;
  sizeChart: { size: string; chestOrFootCm: string; waistOrUsSize: string }[];
}

export interface DealCoupon {
  code: string;
  title: string;
  discount: string;
  minOrder: number;
  description: string;
  validTill: string;
  category?: ProductCategory | 'All';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'mary';
  text: string;
  timestamp: Date;
  language?: Language;
  products?: Product[];
  comparison?: ComparisonData;
  orderInfo?: OrderTrackingInfo;
  deals?: DealCoupon[];
  sizeRecommendation?: SizeRecommendation;
  quickReplies?: string[];
  actionType?: 'add_to_cart' | 'compare' | 'show_deals' | 'track_order' | 'size_guide' | 'stop_convo' | 'help' | 'general';
}

export interface MaryAiResponse {
  replyText: string;
  language: Language;
  detectedIntent: string;
  products?: Product[];
  comparison?: ComparisonData;
  orderInfo?: OrderTrackingInfo;
  deals?: DealCoupon[];
  sizeRecommendation?: SizeRecommendation;
  quickReplies?: string[];
  suggestedAction?: string;
}
