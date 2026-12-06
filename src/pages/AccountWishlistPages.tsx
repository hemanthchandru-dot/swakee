import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, LogOut, Package, ShieldCheck, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { OrderRecord, Product } from '../types/store';
import { ProductCard } from '../components/ProductCard';
import { formatInr } from '../utils/whatsapp';

export function AccountPage() {
  const { firebaseUser, profile, authLoading, signInWithGoogle, signOutUser, getIdToken } =
    useStore();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    if (!firebaseUser) {
      setOrders([]);
      return;
    }
    const loadMyOrders = async () => {
      setLoadingOrders(true);
      try {
        const token = await getIdToken();
        const res = await fetch('/api/orders/my', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setOrders((await res.json()) as OrderRecord[]);
        }
      } finally {
        setLoadingOrders(false);
      }
    };
    void loadMyOrders();
  }, [firebaseUser, getIdToken]);

  if (authLoading) {
    return <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-[#5C555E]">Loading account...</div>;
  }

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="rounded-3xl border border-[#1D1B1E]/10 bg-white p-10">
          <User className="mx-auto h-10 w-10 text-[#6E515F]" />
          <h1 className="mt-4 font-editorial text-4xl font-medium text-[#1D1B1E]">
            Your SWAKEE Account
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5C555E]">
            Sign in with Google to save your wishlist across devices, view your order history, and
            publish verified product reviews.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="mt-7 w-full rounded-full bg-[#1D1B1E] py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#322E34]"
          >
            Continue with Google
          </button>
          <div className="mt-5">
            <Link
              to="/track-order"
              className="text-xs font-medium text-[#5C555E] underline-offset-4 hover:text-[#1D1B1E] hover:underline"
            >
              Track a guest order instead
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#1D1B1E]/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
            {profile?.role === 'admin' ? 'Store Administrator' : 'Customer Account'}
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E]">
            {profile?.displayName || firebaseUser.displayName || 'Welcome Back'}
          </h1>
          <p className="mt-1 text-sm text-[#5C555E]">{profile?.email || firebaseUser.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {profile?.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-full bg-[#1D1B1E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34]"
            >
              <ShieldCheck className="h-4 w-4" />
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 rounded-full border border-[#1D1B1E]/20 px-5 py-2.5 text-xs font-semibold text-[#1D1B1E] hover:bg-[#EFEAF4]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Orders */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-3xl font-medium text-[#1D1B1E]">Your Orders</h2>
          <Link
            to="/track-order"
            className="text-xs font-medium text-[#5C555E] hover:text-[#1D1B1E]"
          >
            Track by Order Number
          </Link>
        </div>

        {loadingOrders ? (
          <p className="mt-6 text-sm text-[#5C555E]">Loading your order history...</p>
        ) : orders.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-[#1D1B1E]/10 bg-white p-10 text-center">
            <Package className="mx-auto h-9 w-9 text-[#8C6D7B]/70" />
            <p className="mt-3 font-editorial text-2xl text-[#1D1B1E]">No orders placed yet</p>
            <Link
              to="/shop"
              className="mt-5 inline-block rounded-full bg-[#1D1B1E] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]"
            >
              Explore Lenses
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1D1B1E]/8 pb-4">
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#1D1B1E]">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-[#5C555E]">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')} ·{' '}
                      <span className="capitalize">
                        {order.orderStatus.replace('_', ' ')}
                      </span>{' '}
                      · {order.paymentMethod}
                    </p>
                  </div>
                  <p className="text-base font-semibold text-[#1D1B1E] tabular-nums">
                    {formatInr(order.totalInr)}
                  </p>
                </div>
                <div className="mt-3 space-y-2 text-sm">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-[#464049]">
                      <span>
                        {item.name} ({item.colour}) · R {item.rightEyePower} / L{' '}
                        {item.leftEyePower} × {item.quantity}
                      </span>
                      <span className="tabular-nums">
                        {formatInr(item.unitPriceInr * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                {order.trackingNote && (
                  <p className="mt-3 text-xs text-[#6E515F]">{order.trackingNote}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export function WishlistPage() {
  const { firebaseUser, wishlistIds, wishlistProducts, signInWithGoogle } = useStore();
  const [guestItems, setGuestItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (firebaseUser) return;
    if (wishlistIds.size === 0) {
      setGuestItems([]);
      return;
    }
    const fetchGuestWishlist = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const all = (await res.json()) as Product[];
          setGuestItems(all.filter((p) => wishlistIds.has(p.id)));
        }
      } finally {
        setLoading(false);
      }
    };
    void fetchGuestWishlist();
  }, [firebaseUser, wishlistIds]);

  const items = firebaseUser ? wishlistProducts : guestItems;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#1D1B1E]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
            Saved Shades
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E] sm:text-5xl">
            Your Wishlist
          </h1>
        </div>
        {!firebaseUser && (
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="rounded-full border border-[#1D1B1E]/20 px-5 py-2 text-xs font-semibold text-[#1D1B1E] hover:bg-[#EFEAF4] whitespace-nowrap"
          >
            Sign in to sync wishlist across devices
          </button>
        )}
      </div>

      {loading ? (
        <p className="mt-10 text-sm text-[#5C555E]">Loading saved lenses...</p>
      ) : items.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-[#1D1B1E]/10 bg-white px-6 py-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#8C6D7B]/60" />
          <p className="mt-4 font-editorial text-3xl text-[#1D1B1E]">No saved lenses yet</p>
          <p className="mt-2 text-sm text-[#5C555E]">
            Tap the heart icon on any shade to keep it here for later.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-block rounded-full bg-[#1D1B1E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]"
          >
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
