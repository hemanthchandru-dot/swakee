import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import type {
  CartItem,
  Category,
  Product,
  ProductReview,
  SiteSettings,
  UserProfile,
} from '../types/store';

interface StoreContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  getIdToken: () => Promise<string | null>;

  settings: SiteSettings | null;
  categories: Category[];
  bestSellers: Product[];
  recentReviews: ProductReview[];
  bootstrapLoading: boolean;
  refreshBootstrap: () => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartMrpTotal: number;
  cartDiscount: number;
  promoCode: string;
  setPromoCode: (code: string) => void;
  promoDiscountInr: number;
  deliveryCharge: number;
  cartTotal: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'key'>) => void;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;

  wishlistIds: Set<number>;
  wishlistProducts: Product[];
  toggleWishlist: (product: Product) => Promise<void>;
  refreshWishlist: () => Promise<void>;

  toast: string | null;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'swakee_cart_v1';
const GUEST_WISHLIST_KEY = 'swakee_guest_wishlist_v1';

const FALLBACK_SETTINGS: SiteSettings = {
  id: 1,
  key: 'main',
  whatsappNumber: '919019991541',
  announcementText:
    'Complimentary shipping across Bangalore on orders above ₹2,000 · Optical guidance available on WhatsApp',
  heroHeadline: 'A New Look. A New You.',
  heroSubheading: 'Discover beautiful contact lenses designed to complement your style.',
  heroImageUrl: '/src/assets/images/swakee_hero_campaign_1796552660967.jpg',
  instagramHandle: '@swakee.lenses',
  supportEmail: 'care@swakee.in',
  freeDeliveryThresholdInr: 2000,
  standardDeliveryFeeInr: 99,
  gaMeasurementId: '',
  gstin: 'To be configured in Admin Settings',
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [settings, setSettings] = useState<SiteSettings | null>(FALLBACK_SETTINGS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [recentReviews, setRecentReviews] = useState<ProductReview[]>([]);
  const [bootstrapLoading, setBootstrapLoading] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('SWAKEE10');

  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [guestWishlistIds, setGuestWishlistIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(GUEST_WISHLIST_KEY);
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(guestWishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [guestWishlistIds]);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    try {
      return await auth.currentUser.getIdToken();
    } catch {
      return null;
    }
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Bootstrap request failed');
      const data = await res.json();
      if (data.settings) setSettings(data.settings);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.bestSellers)) setBestSellers(data.bestSellers);
      if (Array.isArray(data.recentReviews)) setRecentReviews(data.recentReviews);
    } catch (err) {
      console.error('Bootstrap load error:', err);
    } finally {
      setBootstrapLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshBootstrap();
  }, [refreshBootstrap]);

  // Inject Google Analytics dynamically only if admin configured a valid GA4 Measurement ID
  useEffect(() => {
    const gaId = settings?.gaMeasurementId?.trim();
    if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return;
    if (document.getElementById('swakee-ga-script')) return;

    const script = document.createElement('script');
    script.id = 'swakee-ga-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);

    const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag(...args: unknown[]) {
      w.dataLayer?.push(args);
    };
    w.gtag('js', new Date());
    w.gtag('config', gaId);
  }, [settings?.gaMeasurementId]);

  const refreshWishlist = useCallback(async () => {
    if (!auth.currentUser) {
      setWishlistProducts([]);
      return;
    }
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch('/api/wishlist', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const items = (await res.json()) as Product[];
        setWishlistProducts(items);
      }
    } catch {
      // Keep previous wishlist state
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setWishlistProducts([]);
        setAuthLoading(false);
        return;
      }

      try {
        const token = await user.getIdToken();
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = (await res.json()) as UserProfile;
          setProfile(data);
          await refreshWishlist();
        }
      } catch (err) {
        console.error('Failed to synchronize profile:', err);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, [refreshWishlist]);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleAuthProvider);
      showToast('Signed in to SWAKEE');
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        showToast('Sign-in could not be completed. Please try again.');
      }
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setWishlistProducts([]);
    showToast('Signed out');
  }, [showToast]);

  const addToCart = useCallback(
    (incoming: Omit<CartItem, 'key'>) => {
      const key = `${incoming.productId}:${incoming.colour}:${incoming.rightEyePower}:${incoming.leftEyePower}`;
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: Math.min(20, next[idx].quantity + incoming.quantity),
          };
          return next;
        }
        return [...prev, { ...incoming, key }];
      });
      setCartDrawerOpen(true);
      showToast(`Added ${incoming.name} to your bag`);
    },
    [showToast],
  );

  const updateCartQty = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: Math.min(20, quantity) } : item)),
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const wishlistIds = useMemo(() => {
    if (firebaseUser) {
      return new Set(wishlistProducts.map((p) => p.id));
    }
    return new Set(guestWishlistIds);
  }, [firebaseUser, wishlistProducts, guestWishlistIds]);

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (!auth.currentUser) {
        setGuestWishlistIds((prev) => {
          const exists = prev.includes(product.id);
          showToast(exists ? 'Removed from wishlist' : `Saved ${product.name} to wishlist`);
          return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
        });
        return;
      }

      try {
        const token = await auth.currentUser.getIdToken();
        const res = await fetch('/api/wishlist/toggle', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId: product.id }),
        });
        if (res.ok) {
          const { saved } = (await res.json()) as { saved: boolean };
          showToast(saved ? `Saved ${product.name} to wishlist` : 'Removed from wishlist');
          await refreshWishlist();
        }
      } catch {
        showToast('Could not update wishlist right now');
      }
    },
    [refreshWishlist, showToast],
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPriceInr * item.quantity, 0),
    [cart],
  );
  const cartMrpTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.originalPriceInr * item.quantity, 0),
    [cart],
  );
  const cartDiscount = Math.max(0, cartMrpTotal - cartSubtotal);
  const promoDiscountInr =
    promoCode.trim().toUpperCase() === 'SWAKEE10' ? Math.round(cartSubtotal * 0.1) : 0;
  const discountedSubtotal = Math.max(0, cartSubtotal - promoDiscountInr);
  const freeThreshold = settings?.freeDeliveryThresholdInr ?? 2000;
  const standardFee = settings?.standardDeliveryFeeInr ?? 99;
  const deliveryCharge =
    discountedSubtotal === 0 || discountedSubtotal >= freeThreshold ? 0 : standardFee;
  const cartTotal = discountedSubtotal + deliveryCharge;

  return (
    <StoreContext.Provider
      value={{
        firebaseUser,
        profile,
        authLoading,
        signInWithGoogle,
        signOutUser,
        getIdToken,
        settings,
        categories,
        bestSellers,
        recentReviews,
        bootstrapLoading,
        refreshBootstrap,
        cart,
        cartCount,
        cartSubtotal,
        cartMrpTotal,
        cartDiscount,
        promoCode,
        setPromoCode,
        promoDiscountInr,
        deliveryCharge,
        cartTotal,
        cartDrawerOpen,
        setCartDrawerOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlistIds,
        wishlistProducts,
        toggleWishlist,
        refreshWishlist,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1D1B1E] px-5 py-2.5 text-sm font-medium text-[#FAF8F5] shadow-lg transition-all"
        >
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
