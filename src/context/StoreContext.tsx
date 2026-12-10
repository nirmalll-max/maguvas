import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CartItem,
  CategoryItem,
  ClientDiary,
  CodSettings,
  CouponItem,
  CustomerUser,
  CustomPage,
  DesignReference,
  InstagramReel,
  Order,
  OrderStatus,
  PaymentMethod,
  PendingAction,
  Product,
  SeoSettings,
  SiteConfig,
  SizeOption,
  WaitlistRequest,
  WhatsAppLogEntry,
} from '../types';
import {
  SEED_CATEGORIES,
  SEED_CLIENT_DIARIES,
  SEED_COD_SETTINGS,
  SEED_COUPONS,
  SEED_CUSTOM_PAGES,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REELS,
  SEED_REFERENCES,
  SEED_SEO_SETTINGS,
  SEED_SITE_CONFIG,
} from '../data/seedData';
import { formatShortTimestamp } from '../utils/formatters';

const STORAGE_KEYS = {
  PRODUCTS: 'maguvas_products_v4',
  CATEGORIES: 'maguvas_categories_v4',
  CUSTOM_PAGES: 'maguvas_pages_v4',
  COUPONS: 'maguvas_coupons_v4',
  COD_SETTINGS: 'maguvas_cod_v4',
  SEO_SETTINGS: 'maguvas_seo_v4',
  REELS: 'maguvas_reels_v4',
  CART: 'maguvas_cart_v4',
  CART_UPDATED_AT: 'maguvas_cart_updated_v4',
  ORDERS: 'maguvas_orders_v4',
  SITE_CONFIG: 'maguvas_site_config_v4',
  CLIENT_DIARIES: 'maguvas_client_diaries_v4',
  REFERENCES: 'maguvas_references_v4',
  WAITLIST: 'maguvas_waitlist_v4',
  CURRENT_USER: 'maguvas_current_user_v4',
  ADMIN_AUTH: 'maguvas_admin_auth_v4',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): boolean {
  try {
    const serialized = JSON.stringify(value);
    if (localStorage.getItem(key) === serialized) {
      return true;
    }
    localStorage.setItem(key, serialized);
    return true;
  } catch (err) {
    console.warn(`LocalStorage write failed (QuotaExceededError) for ${key}:`, err);
    return false;
  }
}

export function getProductSizeStock(product: Product, size: SizeOption): number {
  if (!product.inStock) return 0;
  if (product.sizeStock && typeof product.sizeStock[size] === 'number') {
    return Math.max(0, product.sizeStock[size] ?? 0);
  }
  return size === 'Custom Stitching (Send Measurements)' ? 10 : 5;
}

export interface CheckoutCustomerDetails {
  customerName: string;
  whatsappNumber: string;
  customerEmail?: string;
  address: string;
  city: string;
  state?: string;
  pincode: string;
  videoCallMeasurement: boolean;
  bookingType?: 'Product Order' | 'Video-Call Consultation';
  videoCallSlot?: string;
}

export interface VideoCallBookingInput {
  customerName: string;
  whatsappNumber: string;
  customerEmail?: string;
  outfitType: string;
  consultationMode: string;
  videoCallSlot: string;
  notes?: string;
}

export interface DirectEnquiryInput {
  itemTitle: string;
  productId: string;
  category: string;
  size: SizeOption | string;
  price: number;
  customNotes?: string;
  paymentStatus: 'WhatsApp Enquiry (Direct)' | 'Reference Design Enquiry';
  referenceCode?: string;
}

interface StoreContextValue {
  products: Product[];
  categories: CategoryItem[];
  customPages: CustomPage[];
  coupons: CouponItem[];
  codSettings: CodSettings;
  seoSettings: SeoSettings;
  instagramReels: InstagramReel[];
  clientDiaries: ClientDiary[];
  designReferences: DesignReference[];
  cart: CartItem[];
  cartLastUpdatedAt: number | null;
  orders: Order[];
  waitlist: WaitlistRequest[];
  siteConfig: SiteConfig;
  currentUser: CustomerUser | null;
  pendingAction: PendingAction | null;
  loginModalOpen: boolean;
  cartOpen: boolean;
  customTailoringOpen: boolean;
  myOrdersOpen: boolean;
  adminAuthenticated: boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // UI Drawer/Modal controls
  setCartOpen: (open: boolean) => void;
  setCustomTailoringOpen: (open: boolean) => void;
  setMyOrdersOpen: (open: boolean) => void;
  openLoginModal: (action?: PendingAction | null) => void;
  closeLoginModal: () => void;

  // Customer Auth & Action Gate
  completeCustomerLogin: (input: {
    fullName: string;
    phone: string;
    email: string;
    authProvider: 'otp' | 'google';
  }) => void;
  logoutCustomer: () => void;
  triggerProtectedAction: (action: PendingAction, onCloseCurrentModal?: () => void) => void;

  // Admin auth
  loginAdmin: (pin: string) => boolean;
  logoutAdmin: () => void;

  // Site content & promo timer config
  updateSiteConfig: (patch: Partial<SiteConfig>) => void;

  // Dynamic Categories CRUD
  addCategory: (input: Omit<CategoryItem, 'id'>) => CategoryItem;
  updateCategory: (id: string, patch: Partial<CategoryItem>) => void;
  deleteCategory: (id: string) => void;

  // Custom Extra Pages CRUD
  addCustomPage: (input: Omit<CustomPage, 'id' | 'createdAt'>) => CustomPage;
  updateCustomPage: (id: string, patch: Partial<CustomPage>) => void;
  deleteCustomPage: (id: string) => void;

  // Multi-Coupon Engine CRUD
  addCoupon: (input: Omit<CouponItem, 'id'>) => CouponItem;
  updateCoupon: (id: string, patch: Partial<CouponItem>) => void;
  deleteCoupon: (id: string) => void;
  toggleCouponActive: (id: string) => void;

  // COD & SEO Settings
  updateCodSettings: (patch: Partial<CodSettings>) => void;
  updateSeoSettings: (patch: Partial<SeoSettings>) => void;

  // Product CRUD
  addProduct: (product: Omit<Product, 'id' | 'createdAt'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  toggleProductStock: (id: string) => void;

  // Client Diaries CRUD
  addClientDiary: (diary: Omit<ClientDiary, 'id' | 'createdAt'>) => ClientDiary;
  updateClientDiary: (id: string, patch: Partial<ClientDiary>) => void;
  deleteClientDiary: (id: string) => void;

  // Bespoke Design References CRUD
  addReference: (refItem: Omit<DesignReference, 'id'>) => DesignReference;
  updateReference: (id: string, patch: Partial<DesignReference>) => void;
  deleteReference: (id: string) => void;

  // Instagram Reels CRUD
  addReel: (reel: Omit<InstagramReel, 'id'>) => InstagramReel;
  updateReel: (id: string, patch: Partial<InstagramReel>) => void;
  deleteReel: (id: string) => void;
  moveReel: (id: string, direction: 'up' | 'down') => void;

  // Cart & Inventory Safety actions
  addToCart: (
    product: Product,
    size: SizeOption,
    quantity?: number,
    customNotes?: string,
    userOverride?: CustomerUser
  ) => void;
  updateCartQty: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  simulateAbandonedCartAge: () => void;
  verifyCartStockBeforeCheckout: () => { ok: boolean; error?: string };
  addWaitlistRequest: (product: Product, size: SizeOption, contact: string) => void;

  // Order & Enquiry actions
  placeOrder: (
    customer: CheckoutCustomerDetails,
    paymentStatus: PaymentMethod,
    options?: {
      razorpayPaymentId?: string;
      discountApplied?: number;
      couponUsed?: string;
      codFee?: number;
      codBalanceDue?: number;
    }
  ) => Order;
  markOrderAutoWhatsAppConfirmed: (
    orderId: string,
    customerPhone: string,
    message: string
  ) => Order | undefined;
  attachShipmentToOrder: (
    orderId: string,
    shipment: { awbNumber: string; courierPartner: string; trackingUrl: string }
  ) => void;
  recordEnquiryOrder: (input: DirectEnquiryInput) => Order;
  bookVideoCallConsultation: (input: VideoCallBookingInput) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderDetails: (orderId: string, patch: Partial<Order>) => void;
  logOrderWhatsAppUpdate: (
    orderId: string,
    newStatus: OrderStatus,
    actionLabel: string
  ) => void;

  // Demo utilities
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    loadFromStorage(STORAGE_KEYS.PRODUCTS, SEED_PRODUCTS)
  );
  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES)
  );
  const [customPages, setCustomPages] = useState<CustomPage[]>(() =>
    loadFromStorage(STORAGE_KEYS.CUSTOM_PAGES, SEED_CUSTOM_PAGES)
  );
  const [coupons, setCoupons] = useState<CouponItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.COUPONS, SEED_COUPONS)
  );
  const [codSettings, setCodSettings] = useState<CodSettings>(() => ({
    ...SEED_COD_SETTINGS,
    ...loadFromStorage<Partial<CodSettings>>(STORAGE_KEYS.COD_SETTINGS, {}),
  }));
  const [seoSettings, setSeoSettings] = useState<SeoSettings>(() => ({
    ...SEED_SEO_SETTINGS,
    ...loadFromStorage<Partial<SeoSettings>>(STORAGE_KEYS.SEO_SETTINGS, {}),
  }));

  const [instagramReels, setInstagramReels] = useState<InstagramReel[]>(() =>
    loadFromStorage(STORAGE_KEYS.REELS, SEED_REELS)
  );
  const [clientDiaries, setClientDiaries] = useState<ClientDiary[]>(() =>
    loadFromStorage(STORAGE_KEYS.CLIENT_DIARIES, SEED_CLIENT_DIARIES)
  );
  const [designReferences, setDesignReferences] = useState<DesignReference[]>(() =>
    loadFromStorage(STORAGE_KEYS.REFERENCES, SEED_REFERENCES)
  );
  const [cart, setCart] = useState<CartItem[]>(() => loadFromStorage(STORAGE_KEYS.CART, []));
  const [cartLastUpdatedAt, setCartLastUpdatedAt] = useState<number | null>(() =>
    loadFromStorage<number | null>(STORAGE_KEYS.CART_UPDATED_AT, null)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadFromStorage(STORAGE_KEYS.ORDERS, SEED_ORDERS)
  );
  const [waitlist, setWaitlist] = useState<WaitlistRequest[]>(() =>
    loadFromStorage(STORAGE_KEYS.WAITLIST, [])
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => ({
    ...SEED_SITE_CONFIG,
    ...loadFromStorage<Partial<SiteConfig>>(STORAGE_KEYS.SITE_CONFIG, {}),
  }));
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(() =>
    loadFromStorage<CustomerUser | null>(STORAGE_KEYS.CURRENT_USER, null)
  );
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [customTailoringOpen, setCustomTailoringOpen] = useState(false);
  const [myOrdersOpen, setMyOrdersOpen] = useState(false);

  const [adminAuthenticated, setAdminAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
    } catch {
      return false;
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Persist changes to localStorage
  useEffect(() => {
    if (!saveToStorage(STORAGE_KEYS.PRODUCTS, products)) {
      showToast('Storage almost full — try compressing images or resetting demo data.');
    }
  }, [products, showToast]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CATEGORIES, categories);
  }, [categories]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CUSTOM_PAGES, customPages);
  }, [customPages]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.COUPONS, coupons);
  }, [coupons]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.COD_SETTINGS, codSettings);
  }, [codSettings]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SEO_SETTINGS, seoSettings);
  }, [seoSettings]);

  useEffect(() => {
    if (!saveToStorage(STORAGE_KEYS.REELS, instagramReels)) {
      showToast('Reels storage limit reached — use URLs or smaller files.');
    }
  }, [instagramReels, showToast]);

  useEffect(() => {
    if (!saveToStorage(STORAGE_KEYS.CLIENT_DIARIES, clientDiaries)) {
      showToast('Client Diaries storage limit reached — use smaller compressed images.');
    }
  }, [clientDiaries, showToast]);

  useEffect(() => {
    if (!saveToStorage(STORAGE_KEYS.REFERENCES, designReferences)) {
      showToast('Reference Catalog storage limit reached — use smaller compressed images.');
    }
  }, [designReferences, showToast]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CART, cart);
  }, [cart]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CART_UPDATED_AT, cartLastUpdatedAt);
  }, [cartLastUpdatedAt]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.WAITLIST, waitlist);
  }, [waitlist]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SITE_CONFIG, siteConfig);
  }, [siteConfig]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CURRENT_USER, currentUser);
  }, [currentUser]);

  // Real-time Cross-Tab localStorage Synchronization (/ <-> /admin)
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (!event.key || event.newValue === null) return;
      try {
        const parsed = JSON.parse(event.newValue);
        switch (event.key) {
          case STORAGE_KEYS.PRODUCTS:
            setProducts(parsed);
            break;
          case STORAGE_KEYS.CATEGORIES:
            setCategories(parsed);
            break;
          case STORAGE_KEYS.CUSTOM_PAGES:
            setCustomPages(parsed);
            break;
          case STORAGE_KEYS.COUPONS:
            setCoupons(parsed);
            break;
          case STORAGE_KEYS.COD_SETTINGS:
            setCodSettings({ ...SEED_COD_SETTINGS, ...parsed });
            break;
          case STORAGE_KEYS.SEO_SETTINGS:
            setSeoSettings({ ...SEED_SEO_SETTINGS, ...parsed });
            break;
          case STORAGE_KEYS.REELS:
            setInstagramReels(parsed);
            break;
          case STORAGE_KEYS.CLIENT_DIARIES:
            setClientDiaries(parsed);
            break;
          case STORAGE_KEYS.REFERENCES:
            setDesignReferences(parsed);
            break;
          case STORAGE_KEYS.CART:
            setCart(parsed);
            break;
          case STORAGE_KEYS.CART_UPDATED_AT:
            setCartLastUpdatedAt(parsed);
            break;
          case STORAGE_KEYS.ORDERS:
            setOrders(parsed);
            break;
          case STORAGE_KEYS.WAITLIST:
            setWaitlist(parsed);
            break;
          case STORAGE_KEYS.SITE_CONFIG:
            setSiteConfig({ ...SEED_SITE_CONFIG, ...parsed });
            break;
          case STORAGE_KEYS.CURRENT_USER:
            setCurrentUser(parsed);
            break;
          default:
            break;
        }
      } catch {
        // Ignore malformed storage events
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Cart CRUD
  const addToCart = useCallback(
    (
      product: Product,
      size: SizeOption,
      quantity = 1,
      customNotes?: string,
      userOverride?: CustomerUser
    ) => {
      const activeUser = userOverride || currentUser;
      const now = Date.now();
      setCartLastUpdatedAt(now);
      saveToStorage(STORAGE_KEYS.CART_UPDATED_AT, now);

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.size === size &&
            (item.customNotes || '') === (customNotes || '')
        );
        let next: CartItem[];
        if (existingIndex > -1) {
          next = prev.map((item, idx) =>
            idx === existingIndex
              ? {
                  ...item,
                  quantity: item.quantity + quantity,
                  userName: activeUser?.fullName || item.userName,
                  userPhone: activeUser?.phone || item.userPhone,
                  userEmail: activeUser?.email || item.userEmail,
                }
              : item
          );
        } else {
          next = [
            ...prev,
            {
              id: `cart-${product.id}-${now}`,
              productId: product.id,
              title: product.title,
              category: product.category,
              price: product.price,
              image: product.primaryImage,
              size,
              quantity,
              customNotes,
              userName: activeUser?.fullName,
              userPhone: activeUser?.phone,
              userEmail: activeUser?.email,
            },
          ];
        }
        saveToStorage(STORAGE_KEYS.CART, next);
        return next;
      });
      showToast(`Added "${product.title}" to your bag`);
    },
    [currentUser, showToast]
  );

  const updateCartQty = useCallback((cartItemId: string, delta: number) => {
    const now = Date.now();
    setCartLastUpdatedAt(now);
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === cartItemId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    const now = Date.now();
    setCartLastUpdatedAt(now);
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCartLastUpdatedAt(null);
  }, []);

  const simulateAbandonedCartAge = useCallback(() => {
    const twentyMinsAgo = Date.now() - 22 * 60 * 1000;
    setCartLastUpdatedAt(twentyMinsAgo);
    saveToStorage(STORAGE_KEYS.CART_UPDATED_AT, twentyMinsAgo);
    showToast('Simulated 22 min idle cart — flagged as Abandoned!');
  }, [showToast]);

  // Customer Login & Protected Action Gate
  const openLoginModal = useCallback((action: PendingAction | null = null) => {
    setPendingAction(action);
    setLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
    setPendingAction(null);
  }, []);

  const executePendingAction = useCallback(
    (action: PendingAction, verifiedUser: CustomerUser) => {
      if (action.type === 'add_to_bag' || action.type === 'buy_now') {
        addToCart(
          action.product,
          action.size,
          action.quantity || 1,
          action.customNotes,
          verifiedUser
        );
        setCartOpen(true);
      } else if (action.type === 'book_video_call') {
        setCustomTailoringOpen(true);
      }
    },
    [addToCart]
  );

  const triggerProtectedAction = useCallback(
    (action: PendingAction, onCloseCurrentModal?: () => void) => {
      if (currentUser) {
        if (onCloseCurrentModal) onCloseCurrentModal();
        executePendingAction(action, currentUser);
      } else {
        if (onCloseCurrentModal) onCloseCurrentModal();
        setPendingAction(action);
        setLoginModalOpen(true);
        showToast('Please sign in with your Mobile & Gmail to continue');
      }
    },
    [currentUser, executePendingAction, showToast]
  );

  const completeCustomerLogin = useCallback(
    (input: {
      fullName: string;
      phone: string;
      email: string;
      authProvider: 'otp' | 'google';
    }) => {
      const clean10 = input.phone.replace(/\D/g, '').slice(-10);
      const user: CustomerUser = {
        id: `cust-${Date.now()}`,
        fullName: input.fullName.trim(),
        phone: clean10,
        email: input.email.trim().toLowerCase(),
        authProvider: input.authProvider,
        createdAt: new Date().toISOString(),
      };
      setCurrentUser(user);
      saveToStorage(STORAGE_KEYS.CURRENT_USER, user);

      setCart((prev) =>
        prev.map((item) => ({
          ...item,
          userName: user.fullName,
          userPhone: user.phone,
          userEmail: user.email,
        }))
      );

      setLoginModalOpen(false);
      showToast(`Welcome, ${user.fullName.split(' ')[0]}!`);

      if (pendingAction) {
        const actionToRun = pendingAction;
        setPendingAction(null);
        executePendingAction(actionToRun, user);
      }
    },
    [pendingAction, executePendingAction, showToast]
  );

  const logoutCustomer = useCallback(() => {
    setCurrentUser(null);
    saveToStorage(STORAGE_KEYS.CURRENT_USER, null);
    setMyOrdersOpen(false);
    showToast('Signed out of your boutique account');
  }, [showToast]);

  // Admin Auth
  const loginAdmin = useCallback(
    (pin: string): boolean => {
      if (pin.trim() === siteConfig.adminPin.trim()) {
        setAdminAuthenticated(true);
        try {
          sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
        } catch {
          // ignore
        }
        showToast('Welcome to Maguva’s Staff Portal');
        return true;
      }
      return false;
    },
    [siteConfig.adminPin, showToast]
  );

  const logoutAdmin = useCallback(() => {
    setAdminAuthenticated(false);
    try {
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
    } catch {
      // ignore
    }
    showToast('Signed out of Admin Portal');
  }, [showToast]);

  const updateSiteConfig = useCallback(
    (patch: Partial<SiteConfig>) => {
      setSiteConfig((prev) => ({ ...prev, ...patch }));
      showToast('Site content & promo settings updated live');
    },
    [showToast]
  );

  // Dynamic Categories CRUD
  const addCategory = useCallback(
    (input: Omit<CategoryItem, 'id'>): CategoryItem => {
      const created: CategoryItem = {
        ...input,
        id: `cat-${Date.now()}`,
        showInNav: input.showInNav ?? true,
      };
      setCategories((prev) => [...prev, created]);
      showToast(`Category "${created.name}" added to storefront`);
      return created;
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (id: string, patch: Partial<CategoryItem>) => {
      setCategories((prev) => {
        const target = prev.find((c) => c.id === id);
        if (target && patch.name && patch.name.trim() !== target.name) {
          const oldName = target.name;
          const newName = patch.name.trim();
          // Also rename category across existing products seamlessly
          setProducts((prods) =>
            prods.map((p) => (p.category === oldName ? { ...p, category: newName } : p))
          );
        }
        return prev.map((c) => (c.id === id ? { ...c, ...patch } : c));
      });
      showToast('Category updated');
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Category removed');
    },
    [showToast]
  );

  // Custom Extra Pages CRUD
  const addCustomPage = useCallback(
    (input: Omit<CustomPage, 'id' | 'createdAt'>): CustomPage => {
      const cleanSlug = input.slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-|-$/g, '');
      const page: CustomPage = {
        ...input,
        slug: cleanSlug || `page-${Date.now()}`,
        id: `page-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setCustomPages((prev) => [page, ...prev]);
      showToast(`Published page /page/${page.slug}`);
      return page;
    },
    [showToast]
  );

  const updateCustomPage = useCallback(
    (id: string, patch: Partial<CustomPage>) => {
      setCustomPages((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const nextSlug = patch.slug
            ? patch.slug
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9-]+/g, '-')
                .replace(/^-|-$/g, '')
            : p.slug;
          return { ...p, ...patch, slug: nextSlug || p.slug };
        })
      );
      showToast('Custom page updated');
    },
    [showToast]
  );

  const deleteCustomPage = useCallback(
    (id: string) => {
      setCustomPages((prev) => prev.filter((p) => p.id !== id));
      showToast('Custom page deleted');
    },
    [showToast]
  );

  // Coupons CRUD
  const addCoupon = useCallback(
    (input: Omit<CouponItem, 'id'>): CouponItem => {
      const created: CouponItem = {
        ...input,
        code: input.code.trim().toUpperCase(),
        id: `coup-${Date.now()}`,
      };
      setCoupons((prev) => [created, ...prev]);
      showToast(`Coupon ${created.code} created`);
      return created;
    },
    [showToast]
  );

  const updateCoupon = useCallback(
    (id: string, patch: Partial<CouponItem>) => {
      setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
      showToast('Coupon updated');
    },
    [showToast]
  );

  const deleteCoupon = useCallback(
    (id: string) => {
      setCoupons((prev) => prev.filter((c) => c.id !== id));
      showToast('Coupon deleted');
    },
    [showToast]
  );

  const toggleCouponActive = useCallback(
    (id: string) => {
      setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
      showToast('Coupon status updated');
    },
    [showToast]
  );

  // COD & SEO Settings
  const updateCodSettings = useCallback(
    (patch: Partial<CodSettings>) => {
      setCodSettings((prev) => ({ ...prev, ...patch }));
      showToast('COD settings saved');
    },
    [showToast]
  );

  const updateSeoSettings = useCallback(
    (patch: Partial<SeoSettings>) => {
      setSeoSettings((prev) => ({ ...prev, ...patch }));
      showToast('SEO & JSON-LD schema updated live');
    },
    [showToast]
  );

  // Products CRUD
  const addProduct = useCallback(
    (input: Omit<Product, 'id' | 'createdAt'>): Product => {
      const newProduct: Product = {
        ...input,
        id: `prod-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setProducts((prev) => [newProduct, ...prev]);
      showToast(`Added "${newProduct.title}" to storefront`);
      return newProduct;
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<Product>) => {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      showToast('Design updated on live storefront');
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast('Design removed from inventory');
    },
    [showToast]
  );

  const toggleProductStock = useCallback(
    (id: string) => {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p))
      );
      showToast('Stock status updated');
    },
    [showToast]
  );

  // Client Diaries CRUD
  const addClientDiary = useCallback(
    (input: Omit<ClientDiary, 'id' | 'createdAt'>): ClientDiary => {
      const entry: ClientDiary = {
        ...input,
        id: `diary-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setClientDiaries((prev) => [entry, ...prev]);
      showToast(`Published Client Diary for ${entry.clientName}`);
      return entry;
    },
    [showToast]
  );

  const updateClientDiary = useCallback(
    (id: string, patch: Partial<ClientDiary>) => {
      setClientDiaries((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
      showToast('Client Diary updated');
    },
    [showToast]
  );

  const deleteClientDiary = useCallback(
    (id: string) => {
      setClientDiaries((prev) => prev.filter((d) => d.id !== id));
      showToast('Client Diary removed');
    },
    [showToast]
  );

  // Design References CRUD
  const addReference = useCallback(
    (input: Omit<DesignReference, 'id'>): DesignReference => {
      const entry: DesignReference = {
        ...input,
        id: `ref-${Date.now()}`,
      };
      setDesignReferences((prev) => [entry, ...prev]);
      showToast(`Added Reference ${entry.refCode} to Lookbook`);
      return entry;
    },
    [showToast]
  );

  const updateReference = useCallback(
    (id: string, patch: Partial<DesignReference>) => {
      setDesignReferences((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
      showToast('Design Reference updated');
    },
    [showToast]
  );

  const deleteReference = useCallback(
    (id: string) => {
      setDesignReferences((prev) => prev.filter((r) => r.id !== id));
      showToast('Design Reference deleted');
    },
    [showToast]
  );

  // Instagram Reels CRUD
  const addReel = useCallback(
    (input: Omit<InstagramReel, 'id'>): InstagramReel => {
      const newReel: InstagramReel = {
        ...input,
        id: `reel-${Date.now()}`,
      };
      setInstagramReels((prev) => [newReel, ...prev]);
      showToast('New Instagram Reel added to carousel');
      return newReel;
    },
    [showToast]
  );

  const updateReel = useCallback(
    (id: string, patch: Partial<InstagramReel>) => {
      setInstagramReels((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
      showToast('Instagram slide updated');
    },
    [showToast]
  );

  const deleteReel = useCallback(
    (id: string) => {
      setInstagramReels((prev) => prev.filter((r) => r.id !== id));
      showToast('Instagram slide deleted');
    },
    [showToast]
  );

  const moveReel = useCallback((id: string, direction: 'up' | 'down') => {
    setInstagramReels((prev) => {
      const idx = prev.findIndex((r) => r.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  }, []);

  const verifyCartStockBeforeCheckout = useCallback((): { ok: boolean; error?: string } => {
    for (const item of cart) {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) {
        return { ok: false, error: `"${item.title}" is no longer available.` };
      }
      const available = getProductSizeStock(prod, item.size);
      if (available < item.quantity) {
        return {
          ok: false,
          error:
            available === 0
              ? `Sorry! "${prod.title}" (Size: ${item.size}) just sold out.`
              : `Only ${available} piece(s) left for "${prod.title}" (Size: ${item.size}).`,
        };
      }
    }
    return { ok: true };
  }, [cart, products]);

  const addWaitlistRequest = useCallback(
    (product: Product, size: SizeOption, contact: string) => {
      const entry: WaitlistRequest = {
        id: `wl-${Date.now()}`,
        productId: product.id,
        productTitle: product.title,
        size,
        contact: contact.trim(),
        createdAt: new Date().toISOString(),
      };
      setWaitlist((prev) => [entry, ...prev]);
      showToast(`We'll notify ${entry.contact} when Size ${size} is restocked!`);
    },
    [showToast]
  );

  // Order placement (clamps & deducts per-size stock cleanly on confirmed order)
  const placeOrder = useCallback(
    (
      customer: CheckoutCustomerDetails,
      paymentStatus: PaymentMethod,
      options?: {
        razorpayPaymentId?: string;
        discountApplied?: number;
        couponUsed?: string;
        codFee?: number;
        codBalanceDue?: number;
      }
    ): Order => {
      const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const discount = options?.discountApplied || 0;
      const codFee = options?.codFee || 0;
      const totalAmount = Math.max(0, subtotal - discount + codFee);
      const orderNum = Math.floor(100 + Math.random() * 900);
      const isVideoBooking = customer.bookingType === 'Video-Call Consultation';
      const newOrder: Order = {
        id: `MDH-2026-${orderNum}`,
        bookingType: customer.bookingType || 'Product Order',
        ...customer,
        customerEmail: customer.customerEmail || currentUser?.email,
        whatsappConfirmed: false,
        whatsappLog: [],
        items: cart.map((item) => ({
          productId: item.productId,
          title: item.title,
          category: item.category,
          size: item.size,
          quantity: item.quantity,
          price: item.price,
          customNotes: item.customNotes,
        })),
        totalAmount,
        discountApplied: discount > 0 ? discount : undefined,
        couponUsed: options?.couponUsed,
        codFee: codFee > 0 ? codFee : undefined,
        codBalanceDue:
          options?.codBalanceDue && options.codBalanceDue > 0
            ? options.codBalanceDue
            : undefined,
        paymentStatus,
        razorpayPaymentId: options?.razorpayPaymentId,
        status: isVideoBooking ? 'Video Call Confirmed' : 'Order Confirmed',
        createdAt: new Date().toISOString(),
      };

      // Zero-negative stock deduction for Product Orders
      if (!isVideoBooking && cart.length > 0) {
        setProducts((prevProds) => {
          const updated = prevProds.map((prod) => {
            const matchingItems = cart.filter((c) => c.productId === prod.id);
            if (matchingItems.length === 0) return prod;
            const nextSizeStock: Partial<Record<SizeOption, number>> = {
              ...(prod.sizeStock || {}),
            };
            prod.sizes.forEach((sz) => {
              if (typeof nextSizeStock[sz] !== 'number') {
                nextSizeStock[sz] = getProductSizeStock(prod, sz);
              }
            });
            matchingItems.forEach((ci) => {
              const current = nextSizeStock[ci.size] ?? getProductSizeStock(prod, ci.size);
              nextSizeStock[ci.size] = Math.max(0, current - ci.quantity);
            });
            const anyLeft = prod.sizes.some((sz) => (nextSizeStock[sz] ?? 0) > 0);
            return {
              ...prod,
              sizeStock: nextSizeStock,
              inStock: anyLeft,
            };
          });
          saveToStorage(STORAGE_KEYS.PRODUCTS, updated);
          return updated;
        });
      }

      setOrders((prev) => {
        const next = [newOrder, ...prev];
        saveToStorage(STORAGE_KEYS.ORDERS, next);
        return next;
      });
      setCart([]);
      setCartLastUpdatedAt(null);
      saveToStorage(STORAGE_KEYS.CART, []);
      saveToStorage(STORAGE_KEYS.CART_UPDATED_AT, null);
      showToast(
        isVideoBooking
          ? `Video-Call Booking ${newOrder.id} confirmed!`
          : `Order ${newOrder.id} confirmed!`
      );
      return newOrder;
    },
    [cart, currentUser, showToast]
  );

  const markOrderAutoWhatsAppConfirmed = useCallback(
    (orderId: string, customerPhone: string, message: string): Order | undefined => {
      const clean10 = customerPhone.replace(/\D/g, '').slice(-10);
      const entry: WhatsAppLogEntry = {
        id: `log-auto-${Date.now()}`,
        label: `Auto-sent 'Order Confirmed' WhatsApp from Maguva's (+91 93467 46514) to +91 ${
          clean10 || '9346746514'
        }`,
        status: 'Order Confirmed',
        timestamp: formatShortTimestamp(new Date()),
      };
      let updatedOrder: Order | undefined;
      setOrders((prev) => {
        const next = prev.map((order) => {
          if (order.id !== orderId) return order;
          updatedOrder = {
            ...order,
            whatsappConfirmed: true,
            autoWhatsAppMessage: message,
            whatsappLog: [entry, ...(order.whatsappLog || [])],
          };
          return updatedOrder;
        });
        saveToStorage(STORAGE_KEYS.ORDERS, next);
        return next;
      });
      return updatedOrder;
    },
    []
  );

  const attachShipmentToOrder = useCallback(
    (
      orderId: string,
      shipment: { awbNumber: string; courierPartner: string; trackingUrl: string }
    ) => {
      const entry: WhatsAppLogEntry = {
        id: `log-ship-${Date.now()}`,
        label: `Created ${shipment.courierPartner} AWB ${shipment.awbNumber}`,
        status: 'Dispatched / Out for Delivery',
        timestamp: formatShortTimestamp(new Date()),
      };
      setOrders((prev) => {
        const next = prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                awbNumber: shipment.awbNumber,
                courierPartner: shipment.courierPartner,
                trackingUrl: shipment.trackingUrl,
                trackingOrNote: `${shipment.courierPartner} AWB: ${shipment.awbNumber} (${shipment.trackingUrl})`,
                status: 'Dispatched / Out for Delivery' as OrderStatus,
                whatsappLog: [entry, ...(order.whatsappLog || [])],
              }
            : order
        );
        saveToStorage(STORAGE_KEYS.ORDERS, next);
        return next;
      });
      showToast(`Shipment AWB ${shipment.awbNumber} created via ${shipment.courierPartner}`);
    },
    [showToast]
  );

  const bookVideoCallConsultation = useCallback(
    (input: VideoCallBookingInput): Order => {
      const orderNum = Math.floor(100 + Math.random() * 900);
      const newBooking: Order = {
        id: `MDH-2026-${orderNum}`,
        bookingType: 'Video-Call Consultation',
        customerName: input.customerName.trim(),
        whatsappNumber: input.whatsappNumber.trim(),
        customerEmail: input.customerEmail || currentUser?.email,
        address: input.consultationMode,
        city: 'Vijayawada / Video Call',
        pincode: '',
        videoCallMeasurement: true,
        videoCallSlot: input.videoCallSlot,
        trackingOrNote: input.notes?.trim() || undefined,
        whatsappLog: [],
        items: [
          {
            productId: 'custom-consultation',
            title: input.outfitType,
            category: 'Bespoke Custom Tailoring',
            size: 'Custom Stitching (Send Measurements)',
            quantity: 1,
            price: 0,
            customNotes: input.notes?.trim() || undefined,
          },
        ],
        totalAmount: 0,
        paymentStatus: 'Video-Call Consultation (Free)',
        status: 'Video Call Confirmed',
        createdAt: new Date().toISOString(),
      };
      setOrders((prev) => {
        const next = [newBooking, ...prev];
        saveToStorage(STORAGE_KEYS.ORDERS, next);
        return next;
      });
      showToast(`Consultation ${newBooking.id} booked!`);
      return newBooking;
    },
    [currentUser, showToast]
  );

  const recordEnquiryOrder = useCallback(
    (input: DirectEnquiryInput): Order => {
      const orderNum = Math.floor(100 + Math.random() * 900);
      const newOrder: Order = {
        id: `MDH-2026-${orderNum}`,
        bookingType: 'Product Order',
        customerName: currentUser?.fullName || 'WhatsApp Walk-in / Online Patron',
        whatsappNumber: currentUser?.phone || 'To be shared',
        customerEmail: currentUser?.email,
        address: 'Direct WhatsApp Enquiry',
        city: 'Vijayawada / Online',
        pincode: '',
        videoCallMeasurement: String(input.size).includes('Custom'),
        whatsappLog: [],
        items: [
          {
            productId: input.productId,
            title: input.itemTitle,
            category: input.category,
            size: input.size,
            quantity: 1,
            price: input.price,
            customNotes: input.customNotes,
          },
        ],
        totalAmount: input.price,
        referenceCode: input.referenceCode,
        paymentStatus: input.paymentStatus,
        status: 'Need Details (Call Request)',
        createdAt: new Date().toISOString(),
      };
      setOrders((prev) => {
        const next = [newOrder, ...prev];
        saveToStorage(STORAGE_KEYS.ORDERS, next);
        return next;
      });
      showToast(`Enquiry ${newOrder.id} logged & opening WhatsApp`);
      return newOrder;
    },
    [currentUser, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, status } : order))
      );
      showToast(`Order ${orderId} → ${status}`);
    },
    [showToast]
  );

  const updateOrderDetails = useCallback((orderId: string, patch: Partial<Order>) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, ...patch } : order))
    );
  }, []);

  const logOrderWhatsAppUpdate = useCallback(
    (orderId: string, newStatus: OrderStatus, actionLabel: string) => {
      const entry: WhatsAppLogEntry = {
        id: `log-${Date.now()}`,
        label: `Sent '${actionLabel}' message`,
        status: newStatus,
        timestamp: formatShortTimestamp(new Date()),
      };
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: newStatus,
                whatsappLog: [entry, ...(order.whatsappLog || [])],
              }
            : order
        )
      );
      showToast(`Updated ${orderId} → ${newStatus} & opening WhatsApp`);
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    setProducts(SEED_PRODUCTS);
    setCategories(SEED_CATEGORIES);
    setCustomPages(SEED_CUSTOM_PAGES);
    setCoupons(SEED_COUPONS);
    setCodSettings(SEED_COD_SETTINGS);
    setSeoSettings(SEED_SEO_SETTINGS);
    setInstagramReels(SEED_REELS);
    setClientDiaries(SEED_CLIENT_DIARIES);
    setDesignReferences(SEED_REFERENCES);
    setOrders(SEED_ORDERS);
    setSiteConfig(SEED_SITE_CONFIG);
    setCart([]);
    setCartLastUpdatedAt(null);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(SEED_PRODUCTS));
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(SEED_CATEGORIES));
    localStorage.setItem(STORAGE_KEYS.CUSTOM_PAGES, JSON.stringify(SEED_CUSTOM_PAGES));
    localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(SEED_COUPONS));
    localStorage.setItem(STORAGE_KEYS.COD_SETTINGS, JSON.stringify(SEED_COD_SETTINGS));
    localStorage.setItem(STORAGE_KEYS.SEO_SETTINGS, JSON.stringify(SEED_SEO_SETTINGS));
    localStorage.setItem(STORAGE_KEYS.REELS, JSON.stringify(SEED_REELS));
    localStorage.setItem(STORAGE_KEYS.CLIENT_DIARIES, JSON.stringify(SEED_CLIENT_DIARIES));
    localStorage.setItem(STORAGE_KEYS.REFERENCES, JSON.stringify(SEED_REFERENCES));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(SEED_ORDERS));
    localStorage.setItem(STORAGE_KEYS.SITE_CONFIG, JSON.stringify(SEED_SITE_CONFIG));
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.CART_UPDATED_AT, JSON.stringify(null));
    showToast('Demo data restored to all defaults');
  }, [showToast]);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        customPages,
        coupons,
        codSettings,
        seoSettings,
        instagramReels,
        clientDiaries,
        designReferences,
        cart,
        cartLastUpdatedAt,
        orders,
        waitlist,
        siteConfig,
        currentUser,
        pendingAction,
        loginModalOpen,
        cartOpen,
        customTailoringOpen,
        myOrdersOpen,
        adminAuthenticated,
        toastMessage,
        showToast,
        setCartOpen,
        setCustomTailoringOpen,
        setMyOrdersOpen,
        openLoginModal,
        closeLoginModal,
        completeCustomerLogin,
        logoutCustomer,
        triggerProtectedAction,
        loginAdmin,
        logoutAdmin,
        updateSiteConfig,
        addCategory,
        updateCategory,
        deleteCategory,
        addCustomPage,
        updateCustomPage,
        deleteCustomPage,
        addCoupon,
        updateCoupon,
        deleteCoupon,
        toggleCouponActive,
        updateCodSettings,
        updateSeoSettings,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductStock,
        addClientDiary,
        updateClientDiary,
        deleteClientDiary,
        addReference,
        updateReference,
        deleteReference,
        addReel,
        updateReel,
        deleteReel,
        moveReel,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        simulateAbandonedCartAge,
        verifyCartStockBeforeCheckout,
        addWaitlistRequest,
        placeOrder,
        markOrderAutoWhatsAppConfirmed,
        attachShipmentToOrder,
        recordEnquiryOrder,
        bookVideoCallConsultation,
        updateOrderStatus,
        updateOrderDetails,
        logOrderWhatsAppUpdate,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
