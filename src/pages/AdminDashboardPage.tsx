import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  FolderTree,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type {
  AdminStats,
  Category,
  EnquiryRecord,
  OrderRecord,
  Product,
  SiteSettings,
} from '../types/store';
import { formatInr } from '../utils/whatsapp';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'enquiries' | 'settings';

const DEFAULT_POWERS_CSV =
  '0.00 (Plano), -0.50, -0.75, -1.00, -1.25, -1.50, -2.00, -2.50, -3.00, -3.50, -4.00, -5.00, -6.00';

interface ProductFormState {
  id?: number;
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  colour: string;
  lensType: string;
  lensMaterial: string;
  waterContent: string;
  baseCurve: string;
  diameter: string;
  replacementSchedule: string;
  powersCsv: string;
  supportsPower: boolean;
  priceInr: number;
  originalPriceInr: number;
  stockQty: number;
  inStock: boolean;
  isBestSeller: boolean;
  isDemo: boolean;
  batchTraceabilityCode: string;
  gstRatePercent: number;
  hsnCode: string;
  images: string[];
  description: string;
  usageInstructions: string;
  safetyInformation: string;
}

function createBlankProductForm(): ProductFormState {
  return {
    slug: '',
    name: '',
    brand: 'SWAKEE',
    categorySlug: 'natural-colour-lenses',
    colour: 'Hazel',
    lensType: 'Natural Colour',
    lensMaterial: 'HEMA-NVP Hydrogel',
    waterContent: '42%',
    baseCurve: '8.6 mm',
    diameter: '14.2 mm',
    replacementSchedule: 'Monthly',
    powersCsv: DEFAULT_POWERS_CSV,
    supportsPower: true,
    priceInr: 1299,
    originalPriceInr: 1599,
    stockQty: 25,
    inStock: true,
    isBestSeller: false,
    isDemo: false,
    batchTraceabilityCode: 'SWK-2026-NEW',
    gstRatePercent: 12,
    hsnCode: '90013000',
    images: ['/src/assets/images/swakee_packaging_still_1796552664302.jpg'],
    description: '',
    usageInstructions:
      'Wash and dry hands before handling lenses. Store reusable lenses in fresh disinfecting solution inside a clean case.',
    safetyInformation:
      'Contact lenses are regulated medical devices. Consult a qualified optometrist before wearing cosmetic or power lenses.',
  };
}

function productToForm(p: Product): ProductFormState {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    categorySlug: p.categorySlug,
    colour: p.colour,
    lensType: p.lensType,
    lensMaterial: p.lensMaterial,
    waterContent: p.waterContent,
    baseCurve: p.baseCurve,
    diameter: p.diameter,
    replacementSchedule: p.replacementSchedule,
    powersCsv: p.availablePowers.join(', '),
    supportsPower: p.supportsPower,
    priceInr: p.priceInr,
    originalPriceInr: p.originalPriceInr,
    stockQty: p.stockQty,
    inStock: p.inStock,
    isBestSeller: p.isBestSeller,
    isDemo: p.isDemo,
    batchTraceabilityCode: p.batchTraceabilityCode,
    gstRatePercent: p.gstRatePercent,
    hsnCode: p.hsnCode,
    images: p.images.length > 0 ? p.images : ['/src/assets/images/swakee_packaging_still_1796552664302.jpg'],
    description: p.description,
    usageInstructions: p.usageInstructions,
    safetyInformation: p.safetyInformation,
  };
}

export function AdminDashboardPage() {
  const {
    firebaseUser,
    profile,
    authLoading,
    signInWithGoogle,
    getIdToken,
    refreshBootstrap,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Product modal / form state
  const [editingProduct, setEditingProduct] = useState<ProductFormState | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Category creation state
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Settings saving
  const [savingSettings, setSavingSettings] = useState(false);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication required');
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Request failed');
      }
      return data;
    },
    [getIdToken],
  );

  const loadAllAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [s, p, c, o, e, cfg] = await Promise.all([
        authFetch('/api/admin/stats'),
        authFetch('/api/admin/products'),
        authFetch('/api/admin/categories'),
        authFetch('/api/admin/orders'),
        authFetch('/api/admin/enquiries'),
        fetch('/api/settings').then((r) => r.json()),
      ]);
      setStats(s);
      setProducts(p);
      setCategories(c);
      setOrders(o);
      setEnquiries(e);
      setSettingsForm(cfg);
    } catch (err: any) {
      showToast(err.message || 'Unable to load admin data');
    } finally {
      setLoadingData(false);
    }
  }, [authFetch, showToast]);

  useEffect(() => {
    if (profile?.role === 'admin') {
      void loadAllAdminData();
    }
  }, [profile?.role, loadAllAdminData]);

  const handleImageFileUpload = async (
    file: File,
    onSuccessUrl: (url: string) => void,
  ) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      showToast('Image must be 3 MB or smaller.');
      return;
    }
    setUploadingImage(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      const uploaded = await authFetch('/api/admin/media', {
        method: 'POST',
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64: base64,
        }),
      });
      onSuccessUrl(uploaded.url);
      showToast('Image uploaded successfully');
    } catch (err: any) {
      showToast(err.message || 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingProduct(true);
    try {
      const availablePowers = editingProduct.powersCsv
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        slug:
          editingProduct.slug.trim() ||
          editingProduct.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, ''),
        name: editingProduct.name.trim(),
        brand: editingProduct.brand.trim(),
        categorySlug: editingProduct.categorySlug,
        colour: editingProduct.colour,
        lensType: editingProduct.lensType,
        lensMaterial: editingProduct.lensMaterial,
        waterContent: editingProduct.waterContent,
        baseCurve: editingProduct.baseCurve,
        diameter: editingProduct.diameter,
        replacementSchedule: editingProduct.replacementSchedule,
        availablePowers: availablePowers.length > 0 ? availablePowers : ['0.00 (Plano)'],
        supportsPower: editingProduct.supportsPower,
        priceInr: Number(editingProduct.priceInr),
        originalPriceInr: Number(editingProduct.originalPriceInr),
        stockQty: Number(editingProduct.stockQty),
        inStock: editingProduct.inStock,
        isBestSeller: editingProduct.isBestSeller,
        isDemo: editingProduct.isDemo,
        batchTraceabilityCode: editingProduct.batchTraceabilityCode,
        gstRatePercent: Number(editingProduct.gstRatePercent),
        hsnCode: editingProduct.hsnCode,
        images: editingProduct.images.filter(Boolean),
        description: editingProduct.description,
        usageInstructions: editingProduct.usageInstructions,
        safetyInformation: editingProduct.safetyInformation,
      };

      if (editingProduct.id) {
        await authFetch(`/api/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated');
      } else {
        await authFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('New product created');
      }
      setEditingProduct(null);
      await Promise.all([loadAllAdminData(), refreshBootstrap()]);
    } catch (err: any) {
      showToast(err.message || 'Could not save product');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      showToast('Product deleted');
      await Promise.all([loadAllAdminData(), refreshBootstrap()]);
    } catch (err: any) {
      showToast(err.message || 'Could not delete product');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const slug =
        newCatSlug.trim() ||
        newCatName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      await authFetch('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCatName.trim(), slug, description: newCatDesc.trim() }),
      });
      setNewCatName('');
      setNewCatSlug('');
      setNewCatDesc('');
      showToast('Category added');
      await Promise.all([loadAllAdminData(), refreshBootstrap()]);
    } catch (err: any) {
      showToast(err.message || 'Failed to add category');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    try {
      await authFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      showToast('Category removed');
      await Promise.all([loadAllAdminData(), refreshBootstrap()]);
    } catch (err: any) {
      showToast(err.message || 'Failed to remove category');
    }
  };

  const handleUpdateOrder = async (
    id: number,
    patch: { orderStatus?: string; paymentStatus?: string; trackingNote?: string },
  ) => {
    try {
      await authFetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      showToast('Order updated');
      await loadAllAdminData();
    } catch (err: any) {
      showToast(err.message || 'Could not update order');
    }
  };

  const handleUpdateEnquiry = async (id: number, status: string) => {
    try {
      await authFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast('Enquiry status updated');
      await loadAllAdminData();
    } catch (err: any) {
      showToast(err.message || 'Could not update enquiry');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    setSavingSettings(true);
    try {
      await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          whatsappNumber: settingsForm.whatsappNumber.replace(/\D/g, ''),
          announcementText: settingsForm.announcementText,
          heroHeadline: settingsForm.heroHeadline,
          heroSubheading: settingsForm.heroSubheading,
          heroImageUrl: settingsForm.heroImageUrl,
          instagramHandle: settingsForm.instagramHandle,
          supportEmail: settingsForm.supportEmail,
          freeDeliveryThresholdInr: Number(settingsForm.freeDeliveryThresholdInr),
          standardDeliveryFeeInr: Number(settingsForm.standardDeliveryFeeInr),
          gaMeasurementId: settingsForm.gaMeasurementId || '',
          gstin: settingsForm.gstin || '',
        }),
      });
      showToast('Store settings & WhatsApp configuration saved');
      await refreshBootstrap();
    } catch (err: any) {
      showToast(err.message || 'Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-24 text-center text-sm text-[#5C555E]">
        Verifying admin session...
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="rounded-3xl border border-[#1D1B1E]/10 bg-white p-10">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#6E515F]" />
          <h1 className="mt-4 font-editorial text-4xl font-medium text-[#1D1B1E]">
            SWAKEE Admin Portal
          </h1>
          <p className="mt-3 text-sm text-[#5C555E]">
            Sign in with your authorized store owner Google account to manage products, inventory,
            orders, enquiries, banners, and WhatsApp settings.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="mt-7 w-full rounded-full bg-[#1D1B1E] py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34]"
          >
            Sign In as Store Admin
          </button>
        </div>
      </div>
    );
  }

  if (profile?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="rounded-3xl border border-[#1D1B1E]/10 bg-white p-10">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#8C6D7B]" />
          <h1 className="mt-4 font-editorial text-3xl font-medium text-[#1D1B1E]">
            Admin Access Required
          </h1>
          <p className="mt-3 text-sm text-[#5C555E]">
            You are signed in as <strong>{profile?.email || firebaseUser.email}</strong>, which has
            customer permissions. Only authorized administrator accounts can access the SWAKEE
            dashboard.
          </p>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'products', label: 'Products & Stock', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
    { id: 'settings', label: 'WhatsApp & Banners', icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#1D1B1E]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#6E515F]">
            Role-Protected Management
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-medium text-[#1D1B1E]">
            SWAKEE Admin Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void loadAllAdminData()}
          className="rounded-full border border-[#1D1B1E]/20 px-4 py-2 text-xs font-semibold text-[#1D1B1E] hover:bg-[#EFEAF4] whitespace-nowrap"
        >
          {loadingData ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#1D1B1E] text-[#FAF8F5]'
                  : 'bg-white border border-[#1D1B1E]/12 text-[#5C555E] hover:bg-[#EFEAF4] hover:text-[#1D1B1E]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && stats && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6">
              <p className="text-xs text-[#5C555E]">Total Order Value</p>
              <p className="mt-2 font-editorial text-4xl font-semibold text-[#1D1B1E] tabular-nums">
                {formatInr(stats.totalRevenueInr)}
              </p>
              <p className="mt-1 text-xs text-[#6E515F] tabular-nums">
                {stats.totalOrders} orders ({stats.pendingOrders} awaiting review)
              </p>
            </div>

            <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6">
              <p className="text-xs text-[#5C555E]">WhatsApp &amp; Contact Enquiries</p>
              <p className="mt-2 font-editorial text-4xl font-semibold text-[#1D1B1E] tabular-nums">
                {stats.totalEnquiries}
              </p>
              <p className="mt-1 text-xs text-[#6E515F] tabular-nums">
                {stats.whatsappEnquiries} via WhatsApp · {stats.newEnquiries} new
              </p>
            </div>

            <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6">
              <p className="text-xs text-[#5C555E]">Active Products</p>
              <p className="mt-2 font-editorial text-4xl font-semibold text-[#1D1B1E] tabular-nums">
                {stats.totalProducts}
              </p>
              <p className="mt-1 text-xs text-[#6E515F] tabular-nums">
                {stats.lowStockCount} low stock (≤ 10 units)
              </p>
            </div>

            <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6">
              <p className="text-xs text-[#5C555E]">Newsletter Subscribers</p>
              <p className="mt-2 font-editorial text-4xl font-semibold text-[#1D1B1E] tabular-nums">
                {stats.totalSubscribers}
              </p>
              <p className="mt-1 text-xs text-[#6E515F]">Active mailing list</p>
            </div>
          </div>

          {!settingsForm?.whatsappNumber && (
            <div className="rounded-2xl border border-[#8C6D7B]/40 bg-[#EFEAF4] p-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-semibold text-[#1D1B1E]">
                  WhatsApp Business Number Not Configured Yet
                </p>
                <p className="mt-1 text-xs text-[#464049]">
                  Storefront WhatsApp links currently use the temporary placeholder
                  (91XXXXXXXXXX). Add your live Indian WhatsApp number in Settings.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className="rounded-full bg-[#1D1B1E] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] whitespace-nowrap"
              >
                Configure WhatsApp
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PRODUCTS & INVENTORY */}
      {activeTab === 'products' && (
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-3xl font-medium text-[#1D1B1E]">
              Catalogue &amp; Inventory ({products.length})
            </h2>
            <button
              type="button"
              onClick={() => setEditingProduct(createBlankProductForm())}
              className="inline-flex items-center gap-2 rounded-full bg-[#1D1B1E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF8F5] hover:bg-[#322E34]"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          </div>

          {editingProduct && (
            <form
              onSubmit={handleSaveProduct}
              className="rounded-2xl border border-[#8C6D7B]/40 bg-white p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#1D1B1E]/10 pb-4">
                <h3 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">
                  {editingProduct.id ? `Edit: ${editingProduct.name}` : 'Create New Product'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="text-xs font-medium text-[#5C555E] hover:text-[#1D1B1E]"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">
                    URL Slug (lowercase-hyphens) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.slug}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                      })
                    }
                    placeholder="swakee-velvet-hazel"
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Brand *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.brand}
                    onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Category *</label>
                  <select
                    value={editingProduct.categorySlug}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, categorySlug: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
                  >
                    {categories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Lens Colour *</label>
                  <select
                    value={editingProduct.colour}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, colour: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
                  >
                    {['Hazel', 'Brown', 'Grey', 'Blue', 'Green', 'Honey', 'Clear'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Lens Type *</label>
                  <select
                    value={editingProduct.lensType}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, lensType: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
                  >
                    {[
                      'Natural Colour',
                      'Premium Colour',
                      'Transparent Power',
                      'Toric Astigmatism',
                      'Multifocal',
                      'Lens Care Solution',
                    ].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">
                    Selling Price (INR ₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingProduct.priceInr}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, priceInr: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">
                    Original MRP (INR ₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingProduct.originalPriceInr}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        originalPriceInr: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingProduct.stockQty}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, stockQty: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Lens Material</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.lensMaterial}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, lensMaterial: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Water Content</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.waterContent}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, waterContent: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">
                    Replacement Schedule
                  </label>
                  <select
                    value={editingProduct.replacementSchedule}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        replacementSchedule: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
                  >
                    {['Daily', 'Monthly', 'Quarterly', '6-Month', 'Multi-Purpose'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Base Curve</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.baseCurve}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, baseCurve: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Diameter</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.diameter}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, diameter: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">
                    Batch Traceability Code
                  </label>
                  <input
                    type="text"
                    value={editingProduct.batchTraceabilityCode}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        batchTraceabilityCode: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C555E]">
                  Available Powers (comma separated)
                </label>
                <input
                  type="text"
                  value={editingProduct.powersCsv}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, powersCsv: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm font-mono"
                />
              </div>

              {/* Image Upload & List */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-medium text-[#5C555E]">Product Images</label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1D1B1E]/20 bg-[#EFEAF4] px-4 py-1.5 text-xs font-semibold text-[#1D1B1E] hover:bg-[#DDD4E8]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingImage ? 'Uploading...' : 'Upload Image (JPEG/PNG/WebP)'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          void handleImageFileUpload(f, (url) =>
                            setEditingProduct((prev) =>
                              prev ? { ...prev, images: [...prev.images, url] } : prev,
                            ),
                          );
                        }
                      }}
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-3">
                  {editingProduct.images.map((url, idx) => (
                    <div
                      key={idx}
                      className="relative h-20 w-24 overflow-hidden rounded-xl border border-[#1D1B1E]/15 bg-[#F2ECE4]"
                    >
                      <img src={url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            images: editingProduct.images.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="Remove image"
                        className="absolute right-1 top-1 rounded-full bg-[#1D1B1E]/80 p-1 text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">Description *</label>
                  <textarea
                    required
                    rows={3}
                    value={editingProduct.description}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, description: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">
                    Usage Instructions *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={editingProduct.usageInstructions}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, usageInstructions: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C555E]">
                    Safety Information *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={editingProduct.safetyInformation}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, safetyInformation: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] p-3 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 text-xs text-[#1D1B1E]">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingProduct.inStock}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, inStock: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#1D1B1E]"
                  />
                  In Stock
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingProduct.isBestSeller}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isBestSeller: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#1D1B1E]"
                  />
                  Featured Best Seller
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editingProduct.isDemo}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isDemo: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#1D1B1E]"
                  />
                  Mark as Demo Product
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProduct}
                className="rounded-full bg-[#1D1B1E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34] disabled:opacity-60"
              >
                {savingProduct ? 'Saving...' : 'Save Product'}
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-2xl border border-[#1D1B1E]/10 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#1D1B1E]/10 bg-[#FAF8F5] text-xs text-[#5C555E]">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Colour / Type</th>
                  <th className="px-4 py-3 font-medium">Price / MRP</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D1B1E]/8">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF8F5]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]}
                          alt=""
                          className="h-11 w-14 rounded-lg bg-[#F2ECE4] object-cover"
                        />
                        <div>
                          <p className="font-medium text-[#1D1B1E]">{p.name}</p>
                          <p className="text-xs text-[#5C555E]">
                            {p.replacementSchedule} {p.isDemo ? '· Demo' : ''}{' '}
                            {p.isBestSeller ? '· Best Seller' : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5C555E]">
                      {p.colour} · {p.lensType}
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <p className="font-semibold text-[#1D1B1E]">{formatInr(p.priceInr)}</p>
                      <p className="text-xs text-[#5C555E] line-through">
                        {formatInr(p.originalPriceInr)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums">
                      <span className={p.inStock ? 'text-[#1D1B1E]' : 'text-red-700 font-medium'}>
                        {p.inStock ? `${p.stockQty} units` : 'Out of stock'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(productToForm(p))}
                          className="inline-flex items-center gap-1 rounded-full border border-[#1D1B1E]/15 px-3 py-1.5 text-xs font-medium text-[#1D1B1E] hover:bg-[#EFEAF4]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#5C555E] hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleCreateCategory}
            className="lg:col-span-5 rounded-2xl border border-[#1D1B1E]/10 bg-white p-6 space-y-4 h-fit"
          >
            <h2 className="font-editorial text-2xl font-semibold text-[#1D1B1E]">
              Add New Category
            </h2>
            <div>
              <label className="block text-xs font-medium text-[#5C555E]">Category Name *</label>
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Toric Astigmatism Lenses"
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C555E]">Slug (optional)</label>
              <input
                type="text"
                value={newCatSlug}
                onChange={(e) => setNewCatSlug(e.target.value)}
                placeholder="toric-lenses"
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C555E]">Description</label>
              <textarea
                rows={2}
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] p-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#1D1B1E] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]"
            >
              Add Category
            </button>
          </form>

          <div className="lg:col-span-7 divide-y divide-[#1D1B1E]/10 rounded-2xl border border-[#1D1B1E]/10 bg-white px-6">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-medium text-[#1D1B1E]">{cat.name}</p>
                  <p className="text-xs text-[#5C555E]">
                    /{cat.slug} · {cat.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteCategory(cat.id)}
                  className="p-2 text-[#5C555E] hover:text-red-700"
                  aria-label={`Delete ${cat.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: ORDERS */}
      {activeTab === 'orders' && (
        <div className="mt-8 space-y-4">
          <h2 className="font-editorial text-3xl font-medium text-[#1D1B1E]">
            Customer Orders ({orders.length})
          </h2>
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-10 text-center text-sm text-[#5C555E]">
              No customer orders placed yet.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1D1B1E]/8 pb-4">
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#1D1B1E]">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-[#5C555E]">
                      {order.customerName} · {order.customerPhone} · {order.customerEmail}
                    </p>
                    <p className="mt-1 text-xs text-[#5C555E]">
                      {order.shippingAddress.line1}, {order.shippingAddress.city},{' '}
                      {order.shippingAddress.state} – {order.shippingAddress.pincode}
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-lg font-semibold text-[#1D1B1E]">
                      {formatInr(order.totalInr)}
                    </p>
                    <p className="text-xs text-[#5C555E]">
                      {order.paymentMethod} · GST {formatInr(order.gstInr)}
                    </p>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-[#464049]">
                  {order.items.map((item, i) => (
                    <p key={i}>
                      <strong>{item.name}</strong> ({item.colour}) — R: {item.rightEyePower} / L:{' '}
                      {item.leftEyePower} × {item.quantity}
                    </p>
                  ))}
                  {order.prescriptionMeta.optometristName && (
                    <p className="text-[#6E515F]">
                      Optometrist: {order.prescriptionMeta.optometristName}{' '}
                      {order.prescriptionMeta.prescriptionDate
                        ? `(${order.prescriptionMeta.prescriptionDate})`
                        : ''}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <select
                    value={order.orderStatus}
                    onChange={(e) =>
                      void handleUpdateOrder(order.id, { orderStatus: e.target.value })
                    }
                    className="rounded-full border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-medium"
                  >
                    {[
                      'placed',
                      'prescription_verified',
                      'packed',
                      'shipped',
                      'delivered',
                      'cancelled',
                    ].map((st) => (
                      <option key={st} value={st}>
                        Order: {st.replace('_', ' ')}
                      </option>
                    ))}
                  </select>

                  <select
                    value={order.paymentStatus}
                    onChange={(e) =>
                      void handleUpdateOrder(order.id, { paymentStatus: e.target.value })
                    }
                    className="rounded-full border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-medium"
                  >
                    {['pending', 'awaiting_verification', 'paid', 'cod_confirmed'].map((ps) => (
                      <option key={ps} value={ps}>
                        Payment: {ps.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 5: ENQUIRIES */}
      {activeTab === 'enquiries' && (
        <div className="mt-8 space-y-4">
          <h2 className="font-editorial text-3xl font-medium text-[#1D1B1E]">
            WhatsApp &amp; Contact Enquiries ({enquiries.length})
          </h2>
          {enquiries.length === 0 ? (
            <div className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-10 text-center text-sm text-[#5C555E]">
              Customer WhatsApp clicks and contact enquiries will appear here automatically.
            </div>
          ) : (
            enquiries.map((enq) => (
              <div
                key={enq.id}
                className="rounded-2xl border border-[#1D1B1E]/10 bg-white p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-[#5C555E]">
                    <span className="font-semibold text-[#1D1B1E] uppercase">
                      {enq.source.replace('_', ' ')}
                    </span>
                    {enq.productName && ` · ${enq.productName}`}
                    {enq.colour && ` (${enq.colour})`}
                    {enq.estimatedPriceInr ? ` · ${formatInr(enq.estimatedPriceInr)}` : ''}
                  </div>
                  <select
                    value={enq.status}
                    onChange={(e) => void handleUpdateEnquiry(enq.id, e.target.value)}
                    className="rounded-full border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3 py-1 text-xs font-medium"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>

                {(enq.customerName || enq.customerEmail || enq.customerPhone) && (
                  <p className="text-xs text-[#6E515F]">
                    {[enq.customerName, enq.customerPhone, enq.customerEmail]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}

                <pre className="whitespace-pre-wrap rounded-xl bg-[#FAF8F5] p-3.5 font-sans text-xs text-[#464049]">
                  {enq.message}
                </pre>
                <p className="text-[11px] text-[#5C555E]">
                  {new Date(enq.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 6: SETTINGS, BANNERS & WHATSAPP */}
      {activeTab === 'settings' && settingsForm && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-8 rounded-2xl border border-[#1D1B1E]/10 bg-white p-7 space-y-6 max-w-3xl"
        >
          <div>
            <h2 className="font-editorial text-3xl font-medium text-[#1D1B1E]">
              WhatsApp, Banners &amp; Store Configuration
            </h2>
            <p className="mt-1 text-xs text-[#5C555E]">
              Changes saved here immediately update the live SWAKEE storefront and all WhatsApp
              enquiry buttons.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 rounded-xl bg-[#EFEAF4]/70 p-4">
              <label className="block text-xs font-semibold text-[#1D1B1E]">
                WhatsApp Business Number (with country code, digits only)
              </label>
              <input
                type="text"
                value={settingsForm.whatsappNumber}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    whatsappNumber: e.target.value.replace(/\D/g, ''),
                  })
                }
                placeholder="9198XXXXXXXX (leave empty to keep temporary placeholder)"
                className="mt-1.5 w-full rounded-xl border border-[#1D1B1E]/15 bg-white px-3.5 py-2.5 text-sm font-mono"
              />
              <p className="mt-1.5 text-[11px] text-[#5C555E]">
                Example for India: <code>919876543210</code>. Used across every product card,
                product page, cart drawer, checkout, and floating WhatsApp button.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5C555E]">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                required
                value={settingsForm.announcementText}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5C555E]">
                Homepage Hero Headline
              </label>
              <input
                type="text"
                required
                value={settingsForm.heroHeadline}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroHeadline: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5C555E]">
                Homepage Hero Subheading
              </label>
              <textarea
                rows={2}
                required
                value={settingsForm.heroSubheading}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroSubheading: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] p-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-[#5C555E]">
                  Hero Banner Image URL
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#6E515F] hover:text-[#1D1B1E]">
                  <Upload className="h-3.5 w-3.5" />
                  Upload New Banner
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        void handleImageFileUpload(f, (url) =>
                          setSettingsForm((prev) =>
                            prev ? { ...prev, heroImageUrl: url } : prev,
                          ),
                        );
                      }
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                required
                value={settingsForm.heroImageUrl}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroImageUrl: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C555E]">
                Free Delivery Threshold (INR ₹)
              </label>
              <input
                type="number"
                min={0}
                value={settingsForm.freeDeliveryThresholdInr}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    freeDeliveryThresholdInr: Number(e.target.value),
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C555E]">
                Standard Delivery Charge (INR ₹)
              </label>
              <input
                type="number"
                min={0}
                value={settingsForm.standardDeliveryFeeInr}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    standardDeliveryFeeInr: Number(e.target.value),
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C555E]">Support Email</label>
              <input
                type="email"
                required
                value={settingsForm.supportEmail}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, supportEmail: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C555E]">Instagram Handle</label>
              <input
                type="text"
                required
                value={settingsForm.instagramHandle}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, instagramHandle: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C555E]">
                GSTIN (for Indian Invoices)
              </label>
              <input
                type="text"
                value={settingsForm.gstin}
                onChange={(e) => setSettingsForm({ ...settingsForm, gstin: e.target.value })}
                placeholder="27AAAAA0000A1Z5"
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C555E]">
                Google Analytics 4 ID (Optional)
              </label>
              <input
                type="text"
                value={settingsForm.gaMeasurementId}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, gaMeasurementId: e.target.value })
                }
                placeholder="G-XXXXXXXXXX"
                className="mt-1 w-full rounded-xl border border-[#1D1B1E]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="rounded-full bg-[#1D1B1E] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] hover:bg-[#322E34] disabled:opacity-60"
          >
            {savingSettings ? 'Saving Settings...' : 'Save Store Settings'}
          </button>
        </form>
      )}
    </div>
  );
}
