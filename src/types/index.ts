export type Category = string;

export interface CategoryItem {
  id: string;
  name: string;
  image: string;
  showInNav?: boolean;
}

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroImage: string;
  bodyText: string;
  linkedCategory: string;
  showInNav: boolean;
  showInFooter: boolean;
  published: boolean;
  createdAt: string;
}

export interface CouponItem {
  id: string;
  code: string;
  discountType: 'percent' | 'flat';
  value: number;
  minCartValue: number;
  active: boolean;
  description?: string;
}

export type CodMode = 'full_cod' | 'partial_cod' | 'prepaid_only';

export interface CodSettings {
  mode: CodMode;
  partialTokenAmount: number;
  codHandlingFee: number;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogImage: string;
  canonicalBaseUrl: string;
  geoLat: string;
  geoLng: string;
  ratingValue: string;
  reviewCount: string;
}

export type ReferenceCategory =
  | 'Maggam Designs'
  | 'Frocks'
  | 'Long Frocks'
  | 'Family Combos';

export const REFERENCE_CATEGORIES: ReferenceCategory[] = [
  'Maggam Designs',
  'Frocks',
  'Long Frocks',
  'Family Combos',
];

export type SizeOption =
  | 'XS'
  | 'S'
  | 'M'
  | 'L'
  | 'XL'
  | 'XXL'
  | 'Custom Stitching (Send Measurements)';

export const STANDARD_SIZES: SizeOption[] = [
  'XS',
  'S',
  'M',
  'L',
  'XL',
  'XXL',
  'Custom Stitching (Send Measurements)',
];

export interface ImageTransform {
  zoom: number; // 1.0 - 1.5
  offsetY: number; // -25 to 25 (%)
  brightness: number; // 85 - 120 (%)
  warmth: number; // 0 - 30 (sepia/warm tint %)
}

export interface Product {
  id: string;
  title: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  fabricAndHandwork: string;
  description: string;
  craftOrigin?: string;
  artisanHours?: string;
  stylingNote?: string;
  primaryImage: string;
  hoverImage: string;
  primaryTransform?: ImageTransform;
  hoverTransform?: ImageTransform;
  sizes: SizeOption[];
  sizeStock?: Partial<Record<SizeOption, number>>;
  inStock: boolean;
  badge?: string;
  promoLabel?: string;
  deliveryEstimate?: string;
  createdAt: string;
}

export interface WaitlistRequest {
  id: string;
  productId: string;
  productTitle: string;
  size: SizeOption;
  contact: string;
  createdAt: string;
}

export interface ClientDiary {
  id: string;
  clientName: string;
  city: string;
  occasion: string;
  quote: string;
  story: string;
  photoUrl: string;
  linkedProductId: string;
  createdAt: string;
}

export interface DesignReference {
  id: string;
  refCode: string;
  title: string;
  category: ReferenceCategory;
  timeline: string;
  startingPrice: number;
  craftNote: string;
  imageUrl: string;
}

export interface InstagramReel {
  id: string;
  title: string;
  caption: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  posterUrl?: string;
  linkedProductId: string;
  viewsLabel?: string;
}

export interface CustomerUser {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  authProvider: 'otp' | 'google';
  createdAt: string;
}

export type PendingAction =
  | {
      type: 'add_to_bag';
      product: Product;
      size: SizeOption;
      quantity?: number;
      customNotes?: string;
    }
  | {
      type: 'buy_now';
      product: Product;
      size: SizeOption;
      quantity?: number;
      customNotes?: string;
    }
  | {
      type: 'book_video_call';
    };

export interface CartItem {
  id: string;
  productId: string;
  title: string;
  category?: string;
  price: number;
  image: string;
  size: SizeOption;
  quantity: number;
  customNotes?: string;
  userName?: string;
  userPhone?: string;
  userEmail?: string;
}

export type OrderStatus =
  | 'Order Confirmed'
  | 'Video Call Confirmed'
  | 'Outfit Readied / Stitching Complete'
  | 'Dispatched / Out for Delivery'
  | 'Need Details (Call Request)'
  | 'Order Denied / Unavailable';

export const ORDER_STATUSES: OrderStatus[] = [
  'Order Confirmed',
  'Video Call Confirmed',
  'Outfit Readied / Stitching Complete',
  'Dispatched / Out for Delivery',
  'Need Details (Call Request)',
  'Order Denied / Unavailable',
];

export type PaymentMethod =
  | 'Paid via Razorpay (UPI / Card)'
  | 'Partial COD (Token Paid via Razorpay)'
  | 'Cash on Delivery (COD)'
  | 'Pay on Confirmation (WhatsApp)'
  | 'Video-Call Consultation (Free)'
  | 'WhatsApp Enquiry (Direct)'
  | 'Reference Design Enquiry';

export interface WhatsAppLogEntry {
  id: string;
  label: string;
  status: OrderStatus;
  timestamp: string;
}

export interface OrderItemSummary {
  productId: string;
  title: string;
  category?: string;
  size: SizeOption | string;
  quantity: number;
  price: number;
  customNotes?: string;
}

export interface Order {
  id: string;
  bookingType?: 'Product Order' | 'Video-Call Consultation';
  customerName: string;
  whatsappNumber: string;
  customerEmail?: string;
  address: string;
  city: string;
  state?: string;
  pincode: string;
  videoCallMeasurement: boolean;
  videoCallSlot?: string;
  trackingOrNote?: string;
  ewayBillNumber?: string;
  awbNumber?: string;
  courierPartner?: string;
  trackingUrl?: string;
  codFee?: number;
  codBalanceDue?: number;
  whatsappConfirmed?: boolean;
  autoWhatsAppMessage?: string;
  whatsappLog?: WhatsAppLogEntry[];
  items: OrderItemSummary[];
  totalAmount: number;
  discountApplied?: number;
  couponUsed?: string;
  referenceCode?: string;
  paymentStatus: PaymentMethod;
  razorpayPaymentId?: string;
  status: OrderStatus;
  createdAt: string;
}

export interface SiteConfig {
  announcementText: string;
  heroHeadline: string;
  heroHighlight: string;
  heroSubheadline: string;
  heroImage: string;
  instagramHandle: string;
  instagramUrl: string;
  youtubeHandle: string;
  youtubeUrl: string;
  promoEnabled: boolean;
  promoTitle: string;
  couponCode: string;
  discountPercent: number;
  promoEndsAt: string;
  adminPin: string;
}

export interface BoutiqueInfo {
  name: string;
  tagline: string;
  address: string;
  phoneDisplay: string;
  whatsappDigits: string;
  whatsappUrl: string;
  hours: {
    monday: string;
    tueSat: string;
    sunday: string;
  };
  rating: string;
  reviewCount: string;
  estYear: string;
  youtubeHandle: string;
  youtubeUrl: string;
  instagramHandle: string;
  instagramUrl: string;
}
