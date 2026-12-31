"use client";

import React, { useState, useMemo } from "react";
import {
  Package,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  Plus,
  Edit3,
  Trash2,
  Star,
  Layout,
  FileText,
  Tag,
  Ticket,
  MessageSquare,
  Check,
  X,
  Eye,
  EyeOff,
  Upload,
  LayoutGrid,
  List,
  Users,
  Download,
  ExternalLink,
} from "lucide-react";
import type { ProductDTO, ProductVariant } from "@/lib/types";
import { formatINR } from "@/lib/types";
import { downloadOrderInvoice, formatItemSize } from "@/lib/invoice";
import { useStore } from "@/context/StoreContext";
import {
  useAdminViewModel,
  type HomepageBlockDTO,
  type CmsContentDTO,
  type OfferDTO,
  type CouponDTO,
  type ReviewDTO,
} from "@/viewmodels/useAdminViewModel";

interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  state: string;
  pinCode: string;
  status: string;
  trackingNumber: string | null;
  total: number;
  createdAt: string;
  items: { id: string; name: string; size: string; price: number; quantity: number }[];
}

interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  role: string;
  createdAt: string;
  orders: {
    id: string;
    orderNumber: string;
    status: string;
    total: number;
    createdAt: string;
    items: { id: string; name: string; size: string; quantity: number; price: number }[];
  }[];
}

type AdminTab =
  | "overview"
  | "products"
  | "orders"
  | "refineby"
  | "homepage"
  | "cms"
  | "promotions"
  | "reviews";

interface ManagedPageDef {
  key: string;
  label: string;
  route: string;
  eyebrow: string;
  title: string;
  body: string;
  image: string;
}

const DEFAULT_MANAGED_PAGES: ManagedPageDef[] = [
  {
    key: "page_about_us",
    label: "About Us",
    route: "/about-us",
    eyebrow: "OUR STORY • SINCE 2013",
    title: "Beauty in every detail. Science in every drop.",
    body: "Founded in 2013 and managed by Archana K, LXFX Cosmetics operates as a unit of Lux FX Skin & Hair Care and Institute in Coimbatore, Tamil Nadu, crafting clinically effective skin & hair care formulations.",
    image: "/images/hero/hero-banner.jpg",
  },
  {
    key: "page_contact_us",
    label: "Contact Us",
    route: "/contact-us",
    eyebrow: "GET IN TOUCH",
    title: "We're Here to Help",
    body: "21/C, Mettupalayam Road, Peons Colony, Kavundampalayam, Coimbatore - 641030 • Email: lxfxcosmetics@gmail.com • Phone: +91-9626555770 • Mon–Sat: 8:00 AM – 4:00 PM.",
    image: "/images/hero/ritual-bg.jpg",
  },
  {
    key: "page_privacy_policy",
    label: "Privacy Policy",
    route: "/privacy-policy",
    eyebrow: "LEGAL & PRIVACY",
    title: "Privacy Policy",
    body: "LXFX Cosmetics is committed to protecting your privacy and handling your personal information responsibly across all orders, accounts, and customer care inquiries.",
    image: "/images/categories/skincare.jpg",
  },
  {
    key: "page_terms",
    label: "Terms & Conditions",
    route: "/terms-and-conditions",
    eyebrow: "TERMS OF SERVICE",
    title: "Terms & Conditions",
    body: "Operated by LXFX Cosmetics under the laws of India. All orders are subject to availability, verified UPI payment, and PIN-code regional shipping charges.",
    image: "/images/categories/bodycare.jpg",
  },
  {
    key: "page_franchise",
    label: "Franchise",
    route: "/franchise_enqire",
    eyebrow: "LXFX BUSINESS PARTNERSHIPS",
    title: "Franchise Enquiry",
    body: "Partner with LXFX Cosmetics to launch a turnkey skin & hair clinic, luxury retail studio, or pan-India distribution outlet with full operational & branding support.",
    image: "/images/hero/hero-banner-2.jpg?v=2",
  },
];

const REFINE_SKIN_CONCERNS = ["Acne", "Pigmentation", "Tanning", "Dryness", "Dullness", "Dark spots", "Sun protection", "Blackheads"];
const REFINE_HAIR_CONCERNS = ["Hair fall", "Frizz", "Dandruff", "Weak roots", "Scalp buildup"];
const REFINE_SKIN_HAIR_TYPES = ["Oily", "Dry", "Combination", "Normal", "Sensitive", "All Hair Types"];
const REFINE_CLAIMS = ["Clinically tested", "Sulphate-free", "Silicones-free", "Paraben-free", "pH Balanced"];

const ORDER_STATUSES = ["Pending", "Packed", "Shipped", "Delivered", "Cancelled"];

export function AdminDashboardClient({
  adminEmail,
  initialProducts,
  initialOrders,
  initialHomepageBlocks,
  initialCmsItems,
  initialOffers,
  initialCoupons,
  initialReviews,
  initialUsers = [],
}: {
  adminEmail: string;
  initialProducts: ProductDTO[];
  initialOrders: OrderRecord[];
  initialHomepageBlocks: HomepageBlockDTO[];
  initialCmsItems: CmsContentDTO[];
  initialOffers: OfferDTO[];
  initialCoupons: CouponDTO[];
  initialReviews: ReviewDTO[];
  initialUsers?: AdminUserRecord[];
}) {
  const { showToast } = useStore();
  const vm = useAdminViewModel({
    products: initialProducts,
    homepageBlocks: initialHomepageBlocks,
    cmsItems: initialCmsItems,
    offers: initialOffers,
    coupons: initialCoupons,
    reviews: initialReviews,
  });

  const [tab, setTab] = useState<AdminTab>("overview");
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [ordersView, setOrdersView] = useState<"list" | "card">("card");
  const [productsView, setProductsView] = useState<"list" | "card">("card");
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});
  const [productQuery, setProductQuery] = useState("");

  // Dedicated Refine By (Multi-Select) Global Manager State
  const initialRefineCms = initialCmsItems.find((c) => c.key === "refine_by_filters");
  const parsedRefine = (() => {
    try {
      return initialRefineCms ? JSON.parse(initialRefineCms.body) : null;
    } catch {
      return null;
    }
  })();
  const [refineConfig, setRefineConfig] = useState({
    skinConcerns: (parsedRefine?.skinConcerns as string[]) || REFINE_SKIN_CONCERNS,
    hairConcerns: (parsedRefine?.hairConcerns as string[]) || REFINE_HAIR_CONCERNS,
    skinTypes: (parsedRefine?.skinTypes as string[]) || REFINE_SKIN_HAIR_TYPES,
    claims: (parsedRefine?.claims as string[]) || REFINE_CLAIMS,
  });
  const [refineInputs, setRefineInputs] = useState({
    skinConcerns: "",
    hairConcerns: "",
    skinTypes: "",
    claims: "",
  });

  async function persistRefineConfig(next: typeof refineConfig) {
    setRefineConfig(next);
    const saved = await vm.saveCmsItem({
      key: "refine_by_filters",
      category: "FILTERS",
      title: "Refine By (Multi-Select) Filters",
      body: JSON.stringify(next),
      status: "PUBLISHED",
    });
    if (saved) showToast("Refine By filters updated live");
  }

  // Product Form Modal State
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [pForm, setPForm] = useState({
    name: "",
    category: "Skincare",
    size: "30ml",
    mrp: 599,
    price: 499,
    discountType: "PERCENT" as "PERCENT" | "FIXED",
    discountValue: 0,
    discountActive: false,
    stock: 50,
    isBestSeller: false,
    isNewArrival: false,
    badgeLabel: "",
    image: "/images/products/hyaluronic-serum.jpg",
    description: "",
    skinHairTypesText: "All Skin Types",
    suitableFor: "18 and above",
    concernsText: "Dryness, Dullness",
    claimsList: ["Clinically tested"] as string[],
    ingredientsText: "Hyaluronic Acid: Attracts and retains moisture",
    whenToUse: "AM & PM daily",
    benefitsText: "",
    usageRoutine: "",
    howToUse: "",
    variants: [
      { label: "30ml", size: "30ml", ml: 30, sku: "LXFX-30", mrp: 599, price: 499, stock: 50 },
    ] as ProductVariant[],
  });

  // Review Filters
  const [reviewStatusFilter, setReviewStatusFilter] = useState("ALL");
  const [reviewRatingFilter, setReviewRatingFilter] = useState("ALL");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Quick Add Forms for Homepage / CMS / Offers / Coupons
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [newBlock, setNewBlock] = useState({
    sectionKey: "HERO_SLIDE",
    eyebrow: "",
    title: "",
    subtitle: "",
    ctaLabel: "Shop Now",
    ctaHref: "/collections",
    image: "",
    sortOrder: 1,
    status: "PUBLISHED",
  });

  async function uploadImageFile(file: File, fieldKey: string): Promise<string | null> {
    setUploadingField(fieldKey);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Image upload failed");
        return null;
      }
      showToast("Image uploaded");
      return data.url as string;
    } catch {
      showToast("Image upload failed");
      return null;
    } finally {
      setUploadingField(null);
    }
  }
  const [newCms, setNewCms] = useState({
    key: "",
    category: "BRAND",
    title: "",
    body: "",
    status: "PUBLISHED",
  });
  const [newOffer, setNewOffer] = useState({
    title: "",
    subtitle: "",
    bannerText: "",
    discountType: "PERCENT",
    discountValue: 15,
    bundleRule: "",
    targetScope: "ALL",
    targetValue: "",
    freebieText: "",
  });
  const [footerForm, setFooterForm] = useState({
    about:
      "Since 2013, LXFX Cosmetics has been manufacturing a wide range of premium skin and hair care products.",
    address:
      "21/C, Mettupalayam Road, Peons Colony, Kavundampalayam, Coimbatore - 641030",
    email: "lxfxcosmetics@gmail.com",
    phone: "+91-9626555770",
    hours: "Mon – Sat: 8:00 AM – 4:00 PM | Sunday: Closed",
    instagram: "https://www.instagram.com/lxfxcosmetics?fqnt=MW0wdXJjaTVuaDhqZQ==",
  });

  // Dynamic Shipping Charges Editor State
  const initialShippingCms = initialCmsItems.find((c) => c.key === "shipping_rates");
  const parsedShipping = (() => {
    try {
      return initialShippingCms ? JSON.parse(initialShippingCms.body) : null;
    } catch {
      return null;
    }
  })();
  const [shippingRates, setShippingRates] = useState({
    coimbatore: Number(parsedShipping?.coimbatore ?? 30),
    tamilNadu: Number(parsedShipping?.tamilNadu ?? 50),
    otherStates: Number(parsedShipping?.otherStates ?? 80),
  });

  // Page-Level Image & Content Editor State (with live preview & saved CMS hydration)
  const [selectedPageKey, setSelectedPageKey] = useState("page_about_us");
  const getPageData = (key: string) => {
    const def = DEFAULT_MANAGED_PAGES.find((p) => p.key === key) || DEFAULT_MANAGED_PAGES[0];
    const saved = vm.cmsItems.find((c) => c.key === key);
    if (saved) {
      try {
        const parsed = JSON.parse(saved.body);
        return {
          eyebrow: parsed.eyebrow || def.eyebrow,
          title: saved.title || def.title,
          body: parsed.text || def.body,
          image: parsed.image ?? def.image,
        };
      } catch {
        return { eyebrow: def.eyebrow, title: saved.title || def.title, body: saved.body, image: def.image };
      }
    }
    return { eyebrow: def.eyebrow, title: def.title, body: def.body, image: def.image };
  };
  const [pageEditor, setPageEditor] = useState(() => getPageData("page_about_us"));

  function handleSelectPage(key: string) {
    setSelectedPageKey(key);
    setPageEditor(getPageData(key));
  }
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    description: "",
    discountType: "PERCENT",
    discountValue: 10,
    minOrderValue: 799,
    targetScope: "ALL",
    targetValue: "",
    usageLimit: 100,
    expiresAt: "",
  });

  // KPIs
  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((s, o) => s + o.total, 0);
  const aov = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;
  const lowStockCount = vm.products.filter((p) => !p.isArchived && p.stock < 15).length;
  const pendingReviewsCount = vm.reviews.filter((r) => r.status === "PENDING").length;

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return vm.products;
    return vm.products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.size.toLowerCase().includes(q)
    );
  }, [vm.products, productQuery]);

  const filteredReviews = useMemo(() => {
    return vm.reviews.filter((r) => {
      if (reviewStatusFilter !== "ALL" && r.status !== reviewStatusFilter) return false;
      if (reviewRatingFilter !== "ALL" && r.rating !== Number(reviewRatingFilter)) return false;
      return true;
    });
  }, [vm.reviews, reviewStatusFilter, reviewRatingFilter]);

  function openCreateProduct() {
    setEditingProduct(null);
    setPForm({
      name: "",
      category: "Skincare",
      size: "30ml",
      mrp: 599,
      price: 499,
      discountType: "PERCENT",
      discountValue: 0,
      discountActive: false,
      stock: 50,
      isBestSeller: false,
      isNewArrival: true,
      badgeLabel: "",
      image: "/images/products/hyaluronic-serum.jpg",
      description: "",
      skinHairTypesText: "All Skin Types",
      suitableFor: "18 and above",
      concernsText: "Dryness, Dullness",
      claimsList: ["Clinically tested"],
      ingredientsText: "Hyaluronic Acid: Attracts and retains moisture",
      whenToUse: "AM & PM daily",
      benefitsText: "Deep hydration\nBarrier support",
      usageRoutine: "Step 1: Cleanse\nStep 2: Apply 2–3 drops\nStep 3: Moisturize & SPF",
      howToUse: "Apply 2–3 drops on clean, damp skin and pat gently.",
      variants: [
        { label: "30ml", size: "30ml", ml: 30, sku: "LXFX-30", mrp: 599, price: 499, stock: 50 },
        { label: "50ml", size: "50ml", ml: 50, sku: "LXFX-50", mrp: 899, price: 749, stock: 35 },
      ],
    });
    setShowProductModal(true);
  }

  function openEditProduct(p: ProductDTO) {
    setEditingProduct(p);
    setPForm({
      name: p.name,
      category: p.category,
      size: p.size,
      mrp: p.mrp,
      price: p.price,
      discountType: p.discountType,
      discountValue: p.discountValue,
      discountActive: p.discountActive,
      stock: p.stock,
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
      badgeLabel: p.badgeLabel || "",
      image: p.image,
      description: p.description,
      skinHairTypesText: p.skinHairTypes.join(", "),
      suitableFor: p.suitableFor || "18 and above",
      concernsText: p.concerns.join(", "),
      claimsList: p.claims.length > 0 ? p.claims : ["Clinically tested"],
      ingredientsText: p.ingredients.map((i) => `${i.name}: ${i.role}`).join("\n"),
      whenToUse: p.whenToUse,
      benefitsText: p.benefits.join("\n"),
      usageRoutine: p.usageRoutine || "",
      howToUse: p.howToUse,
      variants:
        p.variants.length > 0
          ? p.variants
          : [{ label: p.size, size: p.size, mrp: p.mrp, price: p.price, stock: p.stock }],
    });
    setShowProductModal(true);
  }

  const computedPreviewPrice = useMemo(() => {
    if (!pForm.discountActive || pForm.discountValue <= 0) return pForm.price;
    if (pForm.discountType === "PERCENT") {
      return Math.max(1, Math.round(pForm.mrp * (1 - Math.min(90, pForm.discountValue) / 100)));
    }
    return Math.max(1, pForm.mrp - pForm.discountValue);
  }, [pForm.mrp, pForm.price, pForm.discountActive, pForm.discountType, pForm.discountValue]);

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    const finalPrice = pForm.discountActive ? computedPreviewPrice : pForm.price;
    if (finalPrice > pForm.mrp) {
      showToast("Selling price cannot exceed MRP");
      return;
    }

    const cleanVariants = pForm.variants.filter(
      (v) => v.size.trim().length > 0 && Number(v.price) > 0
    );

    const payload = {
      name: pForm.name,
      category: pForm.category,
      size: cleanVariants[0]?.size || pForm.size,
      mrp: pForm.mrp,
      price: finalPrice,
      discountType: pForm.discountType,
      discountValue: pForm.discountValue,
      discountActive: pForm.discountActive,
      stock: pForm.stock,
      isBestSeller: pForm.isBestSeller,
      isNewArrival: pForm.isNewArrival,
      badgeLabel: pForm.badgeLabel || null,
      image: pForm.image,
      description: pForm.description,
      skinHairTypes: pForm.skinHairTypesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      suitableFor: pForm.suitableFor.trim() || "18 and above",
      concerns: pForm.concernsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      claims: pForm.claimsList,
      ingredients: pForm.ingredientsText
        .split("\n")
        .map((line) => {
          const [name, ...rest] = line.split(":");
          return name?.trim()
            ? { name: name.trim(), role: rest.join(":").trim() || "Active ingredient" }
            : null;
        })
        .filter(Boolean),
      whenToUse: pForm.whenToUse,
      benefits: pForm.benefitsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      usageRoutine: pForm.usageRoutine,
      howToUse: pForm.howToUse || pForm.usageRoutine,
      variants:
        cleanVariants.length > 0
          ? cleanVariants
          : [{ label: pForm.size, size: pForm.size, mrp: pForm.mrp, price: finalPrice, stock: pForm.stock }],
    };

    const url = editingProduct ? `/api/products/${editingProduct.id}` : "/api/products";
    const method = editingProduct ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(err.error || "Failed to save product");
      return;
    }
    const { product } = await res.json();
    vm.setProducts((prev) =>
      editingProduct ? prev.map((x) => (x.id === product.id ? product : x)) : [product, ...prev]
    );
    setShowProductModal(false);
    showToast(editingProduct ? "Product updated live" : "Product created live");
  }

  async function updateOrderStatus(orderId: string, status: string, trackingNumber?: string) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, ...(trackingNumber !== undefined && { trackingNumber }) }),
    });
    if (res.ok) {
      const { order } = await res.json();
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: order.status, trackingNumber: order.trackingNumber } : o
        )
      );
      showToast(`Order updated to ${status}`);
    }
  }

  const TABS: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "overview", label: "Overview", icon: TrendingUp },
    { id: "products", label: "Products & ml", icon: Package },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "refineby", label: "Refine By", icon: Tag },
    { id: "homepage", label: "Homepage", icon: Layout },
    { id: "cms", label: "Website CMS", icon: FileText },
    { id: "promotions", label: "Offers & Coupons", icon: Tag },
    { id: "reviews", label: `Reviews (${pendingReviewsCount})`, icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-[#FFF7F8] text-[#2B161C] py-8">
      <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#F5D0D8]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
              LXFX ADMIN CONSOLE • {adminEmail}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#2B161C] mt-1">
              Storefront &amp; CMS Control Center
            </h1>
          </div>
          <button
            type="button"
            onClick={openCreateProduct}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold hover:bg-[#3F212A] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto py-4 no-scrollbar">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-[10px] text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? "bg-[#2B161C] text-[#FFF7F8] shadow-sm"
                    : "bg-white/80 text-[#543740] border border-[#F5D0D8] hover:bg-[#FFF0F3]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ================= OVERVIEW TAB (KPIs + MERGED USERS LIST) ================= */}
        {tab === "overview" && (
          <div className="space-y-6 mt-2">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Revenue", value: formatINR(totalRevenue), icon: TrendingUp },
                { label: "Total Orders", value: String(orders.length), icon: ShoppingBag },
                { label: "Registered Users", value: String(initialUsers.length), icon: Users },
                { label: "Low Stock (<15)", value: String(lowStockCount), icon: AlertTriangle },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="bg-white/90 border border-[#F5D0D8] rounded-[10px] p-5 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs text-[#6D4C55]">{kpi.label}</p>
                      <p className="font-editorial text-2xl sm:text-3xl text-[#2B161C] mt-1">
                        {kpi.value}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-[10px] bg-[#FFF0F3] text-[#B85D76] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Merged Registered Users & Purchased List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-[#B85D76]">
                    REGISTERED CUSTOMERS &amp; PURCHASES
                  </p>
                  <h2 className="font-editorial text-2xl text-[#2B161C]">
                    Users Overview ({initialUsers.length}) • Avg Order {formatINR(aov)}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {initialUsers.map((u) => {
                  const purchasedItems = u.orders.flatMap((o) => o.items);
                  const totalQty = purchasedItems.reduce((s, i) => s + i.quantity, 0);
                  const totalSpent = u.orders
                    .filter((o) => o.status !== "Cancelled")
                    .reduce((s, o) => s + o.total, 0);
                  return (
                    <div
                      key={u.id}
                      className="bg-white border border-[#F5D0D8] rounded-[10px] p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#FFF0F3] border border-[#F5D0D8] overflow-hidden flex items-center justify-center shrink-0">
                            {u.avatar ? (
                              <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                            ) : (
                              <Users className="w-4 h-4 text-[#B85D76]" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-sm text-[#2B161C]">{u.name}</p>
                            <p className="text-[11px] text-[#6D4C55]">
                              {u.email} {u.phone ? `• ${u.phone}` : ""}
                            </p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-[10px] bg-[#FFF0F3] text-[#B85D76] text-[10px] font-semibold">
                          {u.role}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center bg-[#FFF7F8] rounded-[8px] p-2.5 border border-[#FCE8EE] text-xs">
                        <div>
                          <p className="text-[10px] text-[#8A626D]">Orders</p>
                          <p className="font-bold text-[#2B161C]">{u.orders.length}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#8A626D]">Items</p>
                          <p className="font-bold text-[#2B161C]">{totalQty}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-[#8A626D]">Spent</p>
                          <p className="font-bold text-[#2B161C]">{formatINR(totalSpent)}</p>
                        </div>
                      </div>

                      {purchasedItems.length > 0 ? (
                        <ul className="space-y-1 text-xs text-[#543740]">
                          {purchasedItems.slice(0, 5).map((item) => (
                            <li key={item.id} className="flex justify-between gap-2">
                              <span className="truncate">
                                {item.name} ({item.size})
                              </span>
                              <span className="font-semibold text-[#B85D76] shrink-0">
                                × {item.quantity}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-[11px] text-[#8A626D]">No purchases yet.</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ================= PRODUCTS & ML VARIANTS TAB ================= */}
        {tab === "products" && (
          <div className="space-y-4 mt-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="Search products by name, category, or ml..."
                className="w-full max-w-md px-4 py-2.5 rounded-[10px] bg-white border border-[#F5D0D8] text-xs focus:outline-none focus:border-[#B85D76]"
              />
              <div className="hidden md:inline-flex rounded-[8px] border border-[#F5D0D8] bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setProductsView("card")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-medium cursor-pointer transition-colors ${
                    productsView === "card"
                      ? "bg-[#2B161C] text-white"
                      : "text-[#543740] hover:bg-[#FFF0F3]"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" /> Cards
                </button>
                <button
                  type="button"
                  onClick={() => setProductsView("list")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-medium cursor-pointer transition-colors ${
                    productsView === "list"
                      ? "bg-[#2B161C] text-white"
                      : "text-[#543740] hover:bg-[#FFF0F3]"
                  }`}
                >
                  <List className="w-3.5 h-3.5" /> List
                </button>
              </div>
            </div>

            {/* Mobile always Card View; Desktop switches between Card and List */}
            <div className={productsView === "list" ? "md:hidden grid grid-cols-1 sm:grid-cols-2 gap-3" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"}>
              {filteredProducts.map((p) => (
                <div
                  key={`card-${p.id}`}
                  className="bg-white border border-[#F5D0D8] rounded-[10px] p-4 flex flex-col justify-between gap-3 shadow-xs"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-16 h-16 rounded-[8px] object-cover border border-[#F5D0D8] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-[#2B161C] leading-snug">{p.name}</p>
                      <p className="text-[11px] text-[#8A626D] mt-0.5">
                        {p.category === "Hair Combos" ? "Hair Care Combos" : p.category} •{" "}
                        {p.variants.map((v) => formatItemSize(v.size)).join(", ")}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="font-bold text-sm text-[#2B161C]">{formatINR(p.price)}</span>
                        <span className="text-xs line-through text-[#8A626D]">{formatINR(p.mrp)}</span>
                        <span className="text-[11px] text-[#6D4C55]">• Stock: {p.stock}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#FCE8EE]">
                    <div className="flex flex-wrap gap-1">
                      {p.isNewArrival && (
                        <span className="px-2 py-0.5 rounded-[10px] bg-[#FFE0E6] text-[#8F2D49] text-[10px] font-semibold">
                          New
                        </span>
                      )}
                      {p.isBestSeller && (
                        <span className="px-2 py-0.5 rounded-[10px] bg-[#2B161C] text-white text-[10px] font-semibold">
                          Best
                        </span>
                      )}
                      {p.isArchived && (
                        <span className="px-2 py-0.5 rounded-[10px] bg-amber-100 text-amber-800 text-[10px] font-semibold">
                          Inactive
                        </span>
                      )}
                    </div>
                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="px-2.5 py-1.5 rounded-[6px] bg-[#FFF0F3] hover:bg-[#FFE0E6] text-[#2B161C] text-xs font-medium cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch(`/api/products/${p.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ isArchived: !p.isArchived }),
                          });
                          if (res.ok) {
                            const { product } = await res.json();
                            vm.setProducts((prev) =>
                              prev.map((x) => (x.id === product.id ? product : x))
                            );
                            showToast(product.isArchived ? "Product deactivated" : "Product activated");
                          }
                        }}
                        className={`px-2 py-1.5 rounded-[6px] text-[11px] font-medium cursor-pointer ${
                          p.isArchived ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {p.isArchived ? "Activate" : "Deactivate"}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm(`Permanently delete "${p.name}"?`)) return;
                          const res = await fetch(`/api/products/${p.id}?hard=true`, { method: "DELETE" });
                          if (res.ok) {
                            vm.setProducts((prev) => prev.filter((x) => x.id !== p.id));
                            showToast("Product deleted");
                          }
                        }}
                        className="p-1.5 rounded-[6px] bg-red-50 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {productsView === "list" && (
            <div className="hidden md:block bg-white border border-[#F5D0D8] rounded-[10px] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFF0F3] text-[#543740] border-b border-[#F5D0D8]">
                  <tr>
                    <th className="p-3">Product</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">ml Variants</th>
                    <th className="p-3">Price / MRP</th>
                    <th className="p-3">Badges</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FCE8EE]">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FFF7F8]/60">
                      <td className="p-3 font-medium flex items-center gap-2.5">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-9 h-9 rounded-[6px] object-cover border border-[#F5D0D8]"
                        />
                        <div>
                          <p className="text-[#2B161C] font-semibold">{p.name}</p>
                          <p className="text-[10px] text-[#8A626D]">
                            {p.rating.toFixed(1)} ★ ({p.reviewCount})
                          </p>
                        </div>
                      </td>
                      <td className="p-3">{p.category}</td>
                      <td className="p-3">
                        {p.variants.map((v) => v.size).join(", ")}
                      </td>
                      <td className="p-3">
                        <span className="font-semibold">{formatINR(p.price)}</span>{" "}
                        <span className="line-through text-[#8A626D]">{formatINR(p.mrp)}</span>
                      </td>
                      <td className="p-3 space-x-1">
                        {p.isNewArrival && (
                          <span className="px-2 py-0.5 rounded-[10px] bg-[#FFE0E6] text-[#8F2D49] text-[10px] font-semibold">
                            New Arrival
                          </span>
                        )}
                        {p.isBestSeller && (
                          <span className="px-2 py-0.5 rounded-[10px] bg-[#2B161C] text-white text-[10px] font-semibold">
                            Best Seller
                          </span>
                        )}
                        {p.badgeLabel && (
                          <span className="px-2 py-0.5 rounded-[10px] bg-[#FFF0F3] border border-[#F5D0D8] text-[#B85D76] text-[10px] font-semibold">
                            {p.badgeLabel}
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        {p.stock}{" "}
                        {p.isArchived && (
                          <span className="ml-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-semibold">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] bg-[#FFF0F3] hover:bg-[#FFE0E6] text-[#2B161C] font-medium cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const res = await fetch(`/api/products/${p.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ isArchived: !p.isArchived }),
                              });
                              if (res.ok) {
                                const { product } = await res.json();
                                vm.setProducts((prev) =>
                                  prev.map((x) => (x.id === product.id ? product : x))
                                );
                                showToast(
                                  product.isArchived ? "Product deactivated" : "Product activated"
                                );
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-[6px] text-xs font-medium cursor-pointer ${
                              p.isArchived
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                            }`}
                          >
                            {p.isArchived ? "Activate" : "Deactivate"}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!confirm(`Permanently delete "${p.name}"? This cannot be undone.`))
                                return;
                              const res = await fetch(`/api/products/${p.id}?hard=true`, {
                                method: "DELETE",
                              });
                              if (res.ok) {
                                vm.setProducts((prev) => prev.filter((x) => x.id !== p.id));
                                showToast("Product deleted permanently");
                              }
                            }}
                            className="p-1.5 rounded-[6px] bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                            title="Delete product permanently"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
          </div>
        )}

        {/* ================= ORDERS TAB ================= */}
        {tab === "orders" && (
          <div className="space-y-4 mt-2">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-[#6D4C55]">
                Showing {orders.length} orders with itemized products &amp; quantities
              </p>
              <div className="inline-flex rounded-[8px] border border-[#F5D0D8] bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setOrdersView("list")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-medium cursor-pointer transition-colors ${
                    ordersView === "list"
                      ? "bg-[#2B161C] text-white"
                      : "text-[#543740] hover:bg-[#FFF0F3]"
                  }`}
                >
                  <List className="w-3.5 h-3.5" /> List
                </button>
                <button
                  type="button"
                  onClick={() => setOrdersView("card")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-medium cursor-pointer transition-colors ${
                    ordersView === "card"
                      ? "bg-[#2B161C] text-white"
                      : "text-[#543740] hover:bg-[#FFF0F3]"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" /> Cards
                </button>
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white border border-[#F5D0D8] rounded-[10px] p-8 text-center text-xs text-[#6D4C55]">
                No orders yet.
              </div>
            ) : ordersView === "list" ? (
              <div className="bg-white border border-[#F5D0D8] rounded-[10px] overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FFF0F3] text-[#543740] border-b border-[#F5D0D8]">
                    <tr>
                      <th className="p-3">Order #</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Ordered Products &amp; Qty</th>
                      <th className="p-3">PIN / City</th>
                      <th className="p-3">Total</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FCE8EE]">
                    {orders.map((o) => (
                      <tr key={o.id} className="align-top">
                        <td className="p-3 font-semibold whitespace-nowrap">{o.orderNumber}</td>
                        <td className="p-3">
                          {o.customerName}
                          <div className="text-[10px] text-[#8A626D]">{o.customerPhone}</div>
                        </td>
                        <td className="p-3">
                          <ul className="space-y-1">
                            {o.items.map((item) => (
                              <li key={item.id} className="text-[11px] text-[#2B161C]">
                                <span className="font-medium">{item.name}</span>{" "}
                                <span className="text-[#8A626D]">({item.size})</span>{" "}
                                <span className="inline-block px-1.5 py-0.5 rounded bg-[#FFF0F3] text-[#B85D76] font-semibold">
                                  × {item.quantity}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {o.city} ({o.pinCode})
                        </td>
                        <td className="p-3 font-semibold whitespace-nowrap">{formatINR(o.total)}</td>
                        <td className="p-3">
                          <select
                            value={o.status}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                            className="px-2.5 py-1.5 rounded-[6px] border border-[#F5D0D8] bg-[#FFF7F8] text-xs"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="bg-white border border-[#F5D0D8] rounded-[10px] p-5 flex flex-col justify-between gap-4 shadow-xs"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm text-[#2B161C]">{o.orderNumber}</p>
                          <p className="text-xs text-[#6D4C55] mt-0.5">
                            {o.customerName} • {o.customerPhone}
                          </p>
                          <p className="text-[11px] text-[#8A626D]">
                            {o.city}, {o.state} ({o.pinCode})
                          </p>
                        </div>
                        <span className="font-editorial text-lg font-semibold text-[#2B161C]">
                          {formatINR(o.total)}
                        </span>
                      </div>

                      <div className="bg-[#FFF7F8] border border-[#FCE8EE] rounded-[8px] p-3 space-y-1.5">
                        <p className="text-[10px] uppercase tracking-wider font-semibold text-[#B85D76]">
                          Ordered Items ({o.items.reduce((s, i) => s + i.quantity, 0)} qty)
                        </p>
                        {o.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="text-[#2B161C] truncate">
                              {item.name} <span className="text-[#8A626D]">({formatItemSize(item.size)})</span>
                            </span>
                            <span className="font-semibold text-[#B85D76] shrink-0">
                              × {item.quantity}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Third-Party Delivery Partner Tracking Link */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase tracking-wider font-semibold text-[#8A626D] block">
                          Delivery Partner Tracking Link
                        </label>
                        <div className="flex gap-1.5">
                          <input
                            value={trackingDrafts[o.id] ?? o.trackingNumber ?? ""}
                            onChange={(e) =>
                              setTrackingDrafts((prev) => ({ ...prev, [o.id]: e.target.value }))
                            }
                            placeholder="https://courier.com/track/..."
                            className="flex-1 px-2.5 py-1.5 rounded-[6px] border border-[#F5D0D8] bg-[#FFF7F8] text-[11px]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateOrderStatus(
                                o.id,
                                o.status,
                                trackingDrafts[o.id] ?? o.trackingNumber ?? ""
                              )
                            }
                            className="px-3 py-1.5 rounded-[6px] bg-[#2B161C] text-white text-[11px] font-semibold cursor-pointer shrink-0"
                          >
                            Save
                          </button>
                        </div>
                        {o.trackingNumber && (
                          <a
                            href={
                              o.trackingNumber.startsWith("http")
                                ? o.trackingNumber
                                : `https://www.google.com/search?q=${encodeURIComponent(o.trackingNumber)}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B85D76] hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" /> Open Tracking Link
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#FCE8EE]">
                      <button
                        type="button"
                        onClick={() => downloadOrderInvoice(o)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#FFF0F3] hover:bg-[#FFE0E6] text-[#2B161C] text-[11px] font-semibold cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Invoice
                      </button>
                      <select
                        value={o.status}
                        onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                        className="px-2.5 py-1.5 rounded-[6px] border border-[#F5D0D8] bg-[#FFF7F8] text-xs font-medium"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= REFINE BY (MULTI-SELECT) MANAGER TAB ================= */}
        {tab === "refineby" && (
          <div className="space-y-4 mt-2">
            <div className="bg-white border border-[#F5D0D8] rounded-[10px] p-5">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-[#B85D76]">
                COLLECTIONS SIDEBAR FILTERS
              </p>
              <h2 className="font-editorial text-2xl text-[#2B161C]">
                Manage Refine By (Multi-Select) Options
              </h2>
              <p className="text-xs text-[#6D4C55] mt-1">
                Add or remove filter tags below — changes sync live to the Collections page sidebar.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(
                [
                  { key: "skinConcerns", label: "Skin Concerns", placeholder: "e.g. Redness" },
                  { key: "hairConcerns", label: "Hair & Scalp Concerns", placeholder: "e.g. Split ends" },
                  { key: "skinTypes", label: "Skin / Hair Type", placeholder: "e.g. Curly Hair" },
                  { key: "claims", label: "Formulation Claims", placeholder: "e.g. Vegan" },
                ] as const
              ).map((group) => (
                <div
                  key={group.key}
                  className="bg-white border border-[#F5D0D8] rounded-[10px] p-5 space-y-3"
                >
                  <h3 className="font-semibold text-sm text-[#2B161C]">{group.label}</h3>
                  <div className="flex flex-wrap gap-2">
                    {refineConfig[group.key].map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] bg-[#FFF0F3] border border-[#F5D0D8] text-xs font-medium text-[#2B161C]"
                      >
                        {item}
                        <button
                          type="button"
                          onClick={() =>
                            persistRefineConfig({
                              ...refineConfig,
                              [group.key]: refineConfig[group.key].filter((x) => x !== item),
                            })
                          }
                          aria-label={`Remove ${item}`}
                          className="text-[#B85D76] hover:text-red-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const val = refineInputs[group.key].trim();
                      if (!val || refineConfig[group.key].includes(val)) return;
                      persistRefineConfig({
                        ...refineConfig,
                        [group.key]: [...refineConfig[group.key], val],
                      });
                      setRefineInputs((prev) => ({ ...prev, [group.key]: "" }));
                    }}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      value={refineInputs[group.key]}
                      onChange={(e) =>
                        setRefineInputs((prev) => ({ ...prev, [group.key]: e.target.value }))
                      }
                      placeholder={group.placeholder}
                      className="flex-1 px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-[6px] bg-[#2B161C] text-white text-xs font-semibold cursor-pointer"
                    >
                      + Add
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= HOMEPAGE MANAGER TAB ================= */}
        {tab === "homepage" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const saved = await vm.saveHomepageBlock(newBlock);
                if (saved) {
                  showToast("Homepage block saved");
                  setNewBlock({
                    sectionKey: "HERO_SLIDE",
                    eyebrow: "",
                    title: "",
                    subtitle: "",
                    ctaLabel: "Shop Now",
                    ctaHref: "/collections",
                    image: "",
                    sortOrder: vm.homepageBlocks.length + 1,
                    status: "PUBLISHED",
                  });
                }
              }}
              className="lg:col-span-4 bg-white border border-[#F5D0D8] rounded-[10px] p-5 space-y-3 h-fit"
            >
              <h2 className="font-editorial text-xl">Add Homepage Block</h2>
              <select
                value={newBlock.sectionKey}
                onChange={(e) => setNewBlock({ ...newBlock, sectionKey: e.target.value })}
                className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
              >
                <option value="HERO_SLIDE">Hero Slide</option>
                <option value="BANNER">Promotional Banner</option>
                <option value="FEATURED_SECTION">Featured Section</option>
              </select>
              <input
                value={newBlock.eyebrow}
                onChange={(e) => setNewBlock({ ...newBlock, eyebrow: e.target.value })}
                placeholder="Eyebrow (e.g. BEAUTY • SCIENCE • YOU)"
                className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
              />
              <input
                required
                value={newBlock.title}
                onChange={(e) => setNewBlock({ ...newBlock, title: e.target.value })}
                placeholder="Headline Title *"
                className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
              />
              <input
                value={newBlock.subtitle}
                onChange={(e) => setNewBlock({ ...newBlock, subtitle: e.target.value })}
                placeholder="Subtitle"
                className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={newBlock.ctaLabel}
                  onChange={(e) => setNewBlock({ ...newBlock, ctaLabel: e.target.value })}
                  placeholder="CTA Label"
                  className="px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                />
                <input
                  type="number"
                  value={newBlock.sortOrder}
                  onChange={(e) => setNewBlock({ ...newBlock, sortOrder: Number(e.target.value) })}
                  placeholder="Order"
                  className="px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-[#543740] block">
                  Banner / Slide Image
                </label>
                <div className="flex items-center gap-2">
                  <input
                    value={newBlock.image}
                    onChange={(e) => setNewBlock({ ...newBlock, image: e.target.value })}
                    placeholder="/images/uploads/..."
                    className="flex-1 px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#FFF0F3] hover:bg-[#FFE0E6] border border-[#F5D0D8] text-xs font-medium text-[#2B161C] cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingField === "homepage-new" ? "..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadImageFile(f, "homepage-new");
                        if (url) setNewBlock((prev) => ({ ...prev, image: url }));
                      }}
                    />
                  </label>
                </div>
                {newBlock.image && (
                  <img
                    src={newBlock.image}
                    alt="Preview"
                    className="w-full h-24 object-cover rounded-[6px] border border-[#F5D0D8]"
                  />
                )}
              </div>
              <button
                type="submit"
                disabled={vm.busy}
                className="w-full py-2.5 rounded-[10px] bg-[#2B161C] text-white text-xs font-semibold cursor-pointer"
              >
                Save Homepage Block
              </button>
            </form>

            <div className="lg:col-span-8 space-y-3">
              {vm.homepageBlocks.map((b) => (
                <div
                  key={b.id}
                  className="bg-white border border-[#F5D0D8] rounded-[10px] p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {b.image && (
                      <img
                        src={b.image}
                        alt={b.title}
                        className="w-16 h-12 rounded-[6px] object-cover border border-[#F5D0D8] shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-[10px] bg-[#FFF0F3] text-[#B85D76] text-[10px] font-semibold">
                          {b.sectionKey} • #{b.sortOrder}
                        </span>
                        <span className="text-[10px] text-[#8A626D]">
                          {b.status} • Updated by {b.updatedBy || "admin"}
                        </span>
                      </div>
                      <h3 className="font-editorial text-lg mt-1 truncate">{b.title}</h3>
                      {b.subtitle && <p className="text-xs text-[#6D4C55] truncate">{b.subtitle}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <label
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#FFF0F3] hover:bg-[#FFE0E6] border border-[#F5D0D8] text-[11px] font-semibold text-[#2B161C] cursor-pointer"
                      title="Upload / Replace slide image"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingField === `homepage-${b.id}` ? "..." : "Replace Image"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await uploadImageFile(f, `homepage-${b.id}`);
                          if (url) {
                            await vm.saveHomepageBlock({ id: b.id, image: url });
                            showToast("Homepage image updated");
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => vm.saveHomepageBlock({ id: b.id, isVisible: !b.isVisible })}
                      className="p-2 rounded-[6px] bg-[#FFF0F3] text-[#2B161C] cursor-pointer"
                      title="Toggle visibility"
                    >
                      {b.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (confirm("Delete this homepage block?")) {
                          await vm.deleteHomepageBlock(b.id);
                          showToast("Homepage block deleted");
                        }
                      }}
                      className="p-2 rounded-[6px] bg-red-50 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= WEBSITE CMS TAB ================= */}
        {tab === "cms" && (
          <div className="space-y-6 mt-2">
            {/* Shipping Charges Manager */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/shipping-rates", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(shippingRates),
                });
                if (res.ok) showToast("Shipping charges updated live");
              }}
              className="bg-white border border-[#F5D0D8] rounded-[10px] p-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#FCE8EE] pb-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-[#B85D76]">
                    SHIPPING CHARGES (PIN-CODE ZONES)
                  </p>
                  <h2 className="font-editorial text-xl text-[#2B161C]">
                    Regional Delivery Pricing
                  </h2>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-[10px] bg-[#2B161C] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Shipping Rates
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="font-semibold block mb-1">Coimbatore Region (641xxx) — ₹</label>
                  <input
                    type="number"
                    min={0}
                    value={shippingRates.coimbatore}
                    onChange={(e) =>
                      setShippingRates({ ...shippingRates, coimbatore: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Other Districts in Tamil Nadu — ₹</label>
                  <input
                    type="number"
                    min={0}
                    value={shippingRates.tamilNadu}
                    onChange={(e) =>
                      setShippingRates({ ...shippingRates, tamilNadu: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Other States (India) — ₹</label>
                  <input
                    type="number"
                    min={0}
                    value={shippingRates.otherStates}
                    onChange={(e) =>
                      setShippingRates({ ...shippingRates, otherStates: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
              </div>
            </form>

            {/* Visual Page Manager — Clean Dynamic Properties Editor (No Live Preview) */}
            <div className="bg-white border border-[#F5D0D8] rounded-[10px] p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FCE8EE] pb-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-[#B85D76]">
                    VISUAL PAGE MANAGER
                  </p>
                  <h2 className="font-editorial text-xl text-[#2B161C]">
                    Dynamic Page Properties &amp; Content
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DEFAULT_MANAGED_PAGES.map((pg) => (
                    <button
                      key={pg.key}
                      type="button"
                      onClick={() => handleSelectPage(pg.key)}
                      className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold cursor-pointer transition-colors ${
                        selectedPageKey === pg.key
                          ? "bg-[#2B161C] text-white"
                          : "bg-[#FFF0F3] text-[#543740] border border-[#F5D0D8] hover:bg-[#FFE0E6]"
                      }`}
                    >
                      {pg.label}
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const saved = await vm.saveCmsItem({
                    key: selectedPageKey,
                    category: "PAGE",
                    title: pageEditor.title,
                    body: JSON.stringify({
                      eyebrow: pageEditor.eyebrow,
                      text: pageEditor.body,
                      image: pageEditor.image,
                    }),
                    status: "PUBLISHED",
                  });
                  if (saved) showToast("Page properties updated live");
                }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs"
              >
                <div>
                  <label className="font-semibold block mb-1">Eyebrow Caption</label>
                  <input
                    value={pageEditor.eyebrow}
                    onChange={(e) => setPageEditor({ ...pageEditor, eyebrow: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Page Headline</label>
                  <input
                    required
                    value={pageEditor.title}
                    onChange={(e) => setPageEditor({ ...pageEditor, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="font-semibold block mb-1">Page Banner Image</label>
                  <div className="flex items-center gap-2">
                    <input
                      value={pageEditor.image}
                      onChange={(e) => setPageEditor({ ...pageEditor, image: e.target.value })}
                      placeholder="/api/uploads/..."
                      className="flex-1 px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#FFF0F3] hover:bg-[#FFE0E6] border border-[#F5D0D8] font-semibold cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingField === "page-banner" ? "..." : "Upload"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await uploadImageFile(f, "page-banner");
                          if (url) setPageEditor((p) => ({ ...p, image: url }));
                        }}
                      />
                    </label>
                    {pageEditor.image && (
                      <button
                        type="button"
                        onClick={() => setPageEditor((p) => ({ ...p, image: "" }))}
                        className="p-2 rounded-[6px] bg-red-50 text-red-600 cursor-pointer"
                        title="Remove image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="font-semibold block mb-1">Page Content &amp; Sections</label>
                  <textarea
                    rows={5}
                    value={pageEditor.body}
                    onChange={(e) => setPageEditor({ ...pageEditor, body: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div className="md:col-span-2 flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={vm.busy}
                    className="px-5 py-2.5 rounded-[10px] bg-[#2B161C] text-white font-semibold cursor-pointer"
                  >
                    Save &amp; Publish Page
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const def = DEFAULT_MANAGED_PAGES.find((p) => p.key === selectedPageKey);
                      if (def) {
                        setPageEditor({
                          eyebrow: def.eyebrow,
                          title: def.title,
                          body: def.body,
                          image: def.image,
                        });
                        showToast("Reset to default content");
                      }
                    }}
                    className="px-4 py-2.5 rounded-[10px] bg-[#FFF0F3] text-[#2B161C] font-semibold cursor-pointer"
                  >
                    Reset Default
                  </button>
                </div>
              </form>
            </div>

            {/* Dedicated Footer & Contact Management Panel */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const saved = await vm.saveCmsItem({
                  key: "footer_contact",
                  category: "FOOTER",
                  title: "Footer & Contact Details",
                  body: `${footerForm.about}\nAddress: ${footerForm.address}\nEmail: ${footerForm.email}\nPhone: ${footerForm.phone}\nHours: ${footerForm.hours}\nInstagram: ${footerForm.instagram}`,
                  status: "PUBLISHED",
                });
                if (saved) showToast("Footer & Contact settings updated");
              }}
              className="bg-white border border-[#F5D0D8] rounded-[10px] p-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#FCE8EE] pb-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-[#B85D76]">
                    FOOTER MANAGEMENT
                  </p>
                  <h2 className="font-editorial text-xl text-[#2B161C]">
                    Footer, Address, Email &amp; Social Info
                  </h2>
                </div>
                <button
                  type="submit"
                  disabled={vm.busy}
                  className="px-4 py-2 rounded-[10px] bg-[#2B161C] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Footer
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="md:col-span-2">
                  <label className="font-semibold block mb-1">About Us Bio</label>
                  <textarea
                    rows={2}
                    value={footerForm.about}
                    onChange={(e) => setFooterForm({ ...footerForm, about: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Store / Clinic Address</label>
                  <input
                    value={footerForm.address}
                    onChange={(e) => setFooterForm({ ...footerForm, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Contact Email</label>
                  <input
                    value={footerForm.email}
                    onChange={(e) => setFooterForm({ ...footerForm, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Phone / WhatsApp</label>
                  <input
                    value={footerForm.phone}
                    onChange={(e) => setFooterForm({ ...footerForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Opening Hours</label>
                  <input
                    value={footerForm.hours}
                    onChange={(e) => setFooterForm({ ...footerForm, hours: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="font-semibold block mb-1">Instagram Profile URL</label>
                  <input
                    value={footerForm.instagram}
                    onChange={(e) => setFooterForm({ ...footerForm, instagram: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
              </div>
            </form>

          </div>
        )}

        {/* ================= OFFERS & COUPONS TAB ================= */}
        {tab === "promotions" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-2">
            {/* Offers */}
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const saved = await vm.saveOffer(newOffer);
                  if (saved) {
                    showToast("Offer created");
                    setNewOffer({
                      title: "",
                      subtitle: "",
                      bannerText: "",
                      discountType: "PERCENT",
                      discountValue: 15,
                      bundleRule: "",
                      targetScope: "ALL",
                      targetValue: "",
                      freebieText: "",
                    });
                  }
                }}
                className="bg-white border border-[#F5D0D8] rounded-[10px] p-5 space-y-3"
              >
                <h2 className="font-editorial text-xl">Create Offer / Freebie</h2>
                <input
                  required
                  value={newOffer.title}
                  onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                  placeholder="Offer Title *"
                  className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                />
                <input
                  value={newOffer.bannerText}
                  onChange={(e) => setNewOffer({ ...newOffer, bannerText: e.target.value })}
                  placeholder="Sitewide Banner Text"
                  className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newOffer.targetScope}
                    onChange={(e) =>
                      setNewOffer({ ...newOffer, targetScope: e.target.value, targetValue: "" })
                    }
                    className="px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                  >
                    <option value="ALL">Apply to: All Products</option>
                    <option value="CATEGORY">Apply to: Specific Category</option>
                    <option value="PRODUCT">Apply to: Specific Product</option>
                  </select>
                  {newOffer.targetScope === "CATEGORY" ? (
                    <select
                      value={newOffer.targetValue}
                      onChange={(e) => setNewOffer({ ...newOffer, targetValue: e.target.value })}
                      className="px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                    >
                      <option value="">Select Category</option>
                      <option value="Skincare">Skincare</option>
                      <option value="Hair Care">Hair Care</option>
                      <option value="Body Care">Body Care</option>
                      <option value="Lip & Wellness">Lip &amp; Wellness</option>
                      <option value="Face Care Combos">Face Care Combos</option>
                      <option value="Hair Care Combos">Hair Care Combos</option>
                    </select>
                  ) : newOffer.targetScope === "PRODUCT" ? (
                    <select
                      value={newOffer.targetValue}
                      onChange={(e) => setNewOffer({ ...newOffer, targetValue: e.target.value })}
                      className="px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                    >
                      <option value="">Select Product</option>
                      {vm.products.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={newOffer.freebieText}
                      onChange={(e) => setNewOffer({ ...newOffer, freebieText: e.target.value })}
                      placeholder="Optional Freebie (e.g. Free Lip Balm)"
                      className="px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                    />
                  )}
                </div>
                {newOffer.targetScope !== "ALL" && (
                  <input
                    value={newOffer.freebieText}
                    onChange={(e) => setNewOffer({ ...newOffer, freebieText: e.target.value })}
                    placeholder="Optional Freebie / Gift (e.g. Free Lip Balm Lite Vanilla)"
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                  />
                )}
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newOffer.discountType}
                    onChange={(e) => setNewOffer({ ...newOffer, discountType: e.target.value })}
                    className="px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                  >
                    <option value="PERCENT">Percentage (%)</option>
                    <option value="FIXED">Flat Amount (₹)</option>
                  </select>
                  <input
                    type="number"
                    value={newOffer.discountValue}
                    onChange={(e) =>
                      setNewOffer({ ...newOffer, discountValue: Number(e.target.value) })
                    }
                    className="px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-[10px] bg-[#2B161C] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Offer
                </button>
              </form>

              {vm.offers.map((o) => (
                <div
                  key={o.id}
                  className="bg-white border border-[#F5D0D8] rounded-[10px] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-sm">{o.title}</p>
                    <p className="text-xs text-[#6D4C55]">
                      {o.discountType === "PERCENT"
                        ? `${o.discountValue}% OFF`
                        : `₹${o.discountValue} OFF`}{" "}
                      • {o.isActive ? "Active" : "Paused"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => vm.saveOffer({ id: o.id, isActive: !o.isActive })}
                      className="px-3 py-1.5 rounded-[6px] bg-[#FFF0F3] text-xs font-medium cursor-pointer"
                    >
                      {o.isActive ? "Pause" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => vm.deleteOffer(o.id)}
                      className="p-1.5 rounded-[6px] bg-red-50 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupons */}
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const saved = await vm.saveCoupon(newCoupon);
                  if (saved) {
                    showToast("Coupon created");
                    setNewCoupon({
                      code: "",
                      description: "",
                      discountType: "PERCENT",
                      discountValue: 10,
                      minOrderValue: 799,
                      targetScope: "ALL",
                      targetValue: "",
                      usageLimit: 100,
                      expiresAt: "",
                    });
                  }
                }}
                className="bg-white border border-[#F5D0D8] rounded-[10px] p-5 space-y-3"
              >
                <h2 className="font-editorial text-xl">Create Coupon Code</h2>
                <input
                  required
                  value={newCoupon.code}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                  placeholder="Code (e.g. GLOW20) *"
                  className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8] text-xs uppercase"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newCoupon.targetScope}
                    onChange={(e) =>
                      setNewCoupon({ ...newCoupon, targetScope: e.target.value, targetValue: "" })
                    }
                    className="px-2.5 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                  >
                    <option value="ALL">Apply to: All Products</option>
                    <option value="CATEGORY">Apply to: Specific Category</option>
                    <option value="PRODUCT">Apply to: Specific Product</option>
                  </select>
                  {newCoupon.targetScope === "CATEGORY" ? (
                    <select
                      value={newCoupon.targetValue}
                      onChange={(e) => setNewCoupon({ ...newCoupon, targetValue: e.target.value })}
                      className="px-2.5 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                    >
                      <option value="">Select Category</option>
                      <option value="Skincare">Skincare</option>
                      <option value="Hair Care">Hair Care</option>
                      <option value="Body Care">Body Care</option>
                      <option value="Lip & Wellness">Lip &amp; Wellness</option>
                      <option value="Face Care Combos">Face Care Combos</option>
                      <option value="Hair Care Combos">Hair Care Combos</option>
                    </select>
                  ) : newCoupon.targetScope === "PRODUCT" ? (
                    <select
                      value={newCoupon.targetValue}
                      onChange={(e) => setNewCoupon({ ...newCoupon, targetValue: e.target.value })}
                      className="px-2.5 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                    >
                      <option value="">Select Product</option>
                      {vm.products.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={newCoupon.description}
                      onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}
                      placeholder="Short note (optional)"
                      className="px-2.5 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                    />
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={newCoupon.discountType}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                    className="px-2 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                  >
                    <option value="PERCENT">% Off</option>
                    <option value="FIXED">₹ Off</option>
                  </select>
                  <input
                    type="number"
                    value={newCoupon.discountValue}
                    onChange={(e) =>
                      setNewCoupon({ ...newCoupon, discountValue: Number(e.target.value) })
                    }
                    placeholder="Value"
                    className="px-2 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                  />
                  <input
                    type="number"
                    value={newCoupon.minOrderValue}
                    onChange={(e) =>
                      setNewCoupon({ ...newCoupon, minOrderValue: Number(e.target.value) })
                    }
                    placeholder="Min ₹"
                    className="px-2 py-2 rounded-[6px] border border-[#F5D0D8] text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-[10px] bg-[#2B161C] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Coupon
                </button>
              </form>

              {vm.coupons.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-[#F5D0D8] rounded-[10px] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-mono font-bold text-sm text-[#2B161C]">{c.code}</p>
                    <p className="text-xs text-[#6D4C55]">
                      {c.discountType === "PERCENT"
                        ? `${c.discountValue}% OFF`
                        : `₹${c.discountValue} OFF`}{" "}
                      • Min {formatINR(c.minOrderValue)} • {c.isActive ? "Active" : "Disabled"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => vm.saveCoupon({ id: c.id, isActive: !c.isActive })}
                      className="px-3 py-1.5 rounded-[6px] bg-[#FFF0F3] text-xs font-medium cursor-pointer"
                    >
                      {c.isActive ? "Disable" : "Enable"}
                    </button>
                    <button
                      type="button"
                      onClick={() => vm.deleteCoupon(c.id)}
                      className="p-1.5 rounded-[6px] bg-red-50 text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= REVIEWS & RATINGS MODERATION TAB ================= */}
        {tab === "reviews" && (
          <div className="space-y-4 mt-2">
            <div className="flex flex-wrap gap-3">
              <select
                value={reviewStatusFilter}
                onChange={(e) => setReviewStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-[6px] bg-white border border-[#F5D0D8] text-xs"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="HIDDEN">Hidden</option>
                <option value="REJECTED">Rejected</option>
              </select>
              <select
                value={reviewRatingFilter}
                onChange={(e) => setReviewRatingFilter(e.target.value)}
                className="px-3 py-2 rounded-[6px] bg-white border border-[#F5D0D8] text-xs"
              >
                <option value="ALL">All Ratings</option>
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={String(r)}>
                    {r} Stars
                  </option>
                ))}
              </select>
            </div>

            {filteredReviews.length === 0 ? (
              <div className="bg-white border border-[#F5D0D8] rounded-[10px] p-8 text-center text-xs text-[#6D4C55]">
                No reviews match the selected filters.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReviews.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white border border-[#F5D0D8] rounded-[10px] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-sm">{r.customerName}</span>
                        <span className="text-xs text-[#8A626D] ml-2">
                          on {r.product?.name || r.productId}
                        </span>
                        <div className="flex items-center gap-1 mt-0.5 text-[#D48A3B]">
                          {[...Array(r.rating)].map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-[10px] bg-[#FFF0F3] text-[#B85D76] text-[10px] font-semibold">
                          {r.status}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await vm.moderateReview(r.id, { status: "APPROVED" });
                            showToast("Review approved & rating recalculated");
                          }}
                          className="px-2.5 py-1 rounded-[6px] bg-emerald-50 text-emerald-700 text-xs font-medium cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5 inline mr-1" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await vm.moderateReview(r.id, { status: "HIDDEN" });
                            showToast("Review hidden");
                          }}
                          className="px-2.5 py-1 rounded-[6px] bg-amber-50 text-amber-700 text-xs font-medium cursor-pointer"
                        >
                          Hide
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (confirm("Delete this review permanently?")) {
                              await vm.deleteReview(r.id);
                              showToast("Review deleted & rating updated");
                            }
                          }}
                          className="p-1.5 rounded-[6px] bg-red-50 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[#543740]">{r.comment}</p>
                    <div className="flex gap-2">
                      <input
                        value={replyDrafts[r.id] ?? r.adminReply ?? ""}
                        onChange={(e) =>
                          setReplyDrafts({ ...replyDrafts, [r.id]: e.target.value })
                        }
                        placeholder="Write official LXFX reply..."
                        className="flex-1 px-3 py-1.5 rounded-[6px] border border-[#F5D0D8] text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          await vm.moderateReview(r.id, {
                            adminReply: replyDrafts[r.id] ?? r.adminReply ?? "",
                          });
                          showToast("Reply saved");
                        }}
                        className="px-4 py-1.5 rounded-[6px] bg-[#2B161C] text-white text-xs font-medium cursor-pointer"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ================= PRODUCT CREATE / EDIT MODAL ================= */}
      {showProductModal && (
        <div className="fixed inset-0 z-[120] bg-[#2B161C]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-[#FFF7F8] border border-[#F5D0D8] rounded-[12px] w-full max-w-2xl max-h-[88dvh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F5D0D8] pb-3">
              <h2 className="font-editorial text-2xl">
                {editingProduct ? "Edit Product & ml Variants" : "Create New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="p-1.5 rounded-[6px] bg-white border border-[#F5D0D8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Product Name *</label>
                <input
                  required
                  value={pForm.name}
                  onChange={(e) => setPForm({ ...pForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-[6px] bg-white border border-[#F5D0D8]"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Category</label>
                <select
                  value={pForm.category}
                  onChange={(e) => setPForm({ ...pForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-[6px] bg-white border border-[#F5D0D8]"
                >
                  <option>Skincare</option>
                  <option>Hair Care</option>
                  <option>Body Care</option>
                  <option>Lip &amp; Wellness</option>
                  <option>Face Care Combos</option>
                  <option>Hair Combos</option>
                </select>
              </div>
            </div>

            {/* Product Image Upload + Preview */}
            <div className="bg-white border border-[#F5D0D8] rounded-[8px] p-4 space-y-2 text-xs">
              <p className="font-semibold text-[#B85D76] uppercase tracking-wider text-[10px]">
                Product Image
              </p>
              <div className="flex items-center gap-3">
                {pForm.image && (
                  <img
                    src={pForm.image}
                    alt="Product preview"
                    className="w-16 h-16 rounded-[8px] object-cover border border-[#F5D0D8] shrink-0"
                  />
                )}
                <div className="flex-1 flex flex-col sm:flex-row gap-2">
                  <input
                    value={pForm.image}
                    onChange={(e) => setPForm({ ...pForm, image: e.target.value })}
                    placeholder="/images/products/..."
                    className="flex-1 px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#2B161C] hover:bg-[#3F212A] text-white text-xs font-semibold cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingField === "product-image" ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadImageFile(f, "product-image");
                        if (url) setPForm((prev) => ({ ...prev, image: url }));
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Pricing & Discount Controls */}
            <div className="bg-white border border-[#F5D0D8] rounded-[8px] p-4 space-y-3 text-xs">
              <p className="font-semibold text-[#B85D76] uppercase tracking-wider text-[10px]">
                Pricing &amp; Discount Controls
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="block mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    required
                    value={pForm.mrp}
                    onChange={(e) => setPForm({ ...pForm, mrp: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div>
                  <label className="block mb-1">Discount Type</label>
                  <select
                    value={pForm.discountType}
                    onChange={(e) =>
                      setPForm({
                        ...pForm,
                        discountType: e.target.value === "FIXED" ? "FIXED" : "PERCENT",
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-[6px] border border-[#F5D0D8]"
                  >
                    <option value="PERCENT">Percent (%)</option>
                    <option value="FIXED">Flat (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-1">Discount Value</label>
                  <input
                    type="number"
                    value={pForm.discountValue}
                    onChange={(e) => setPForm({ ...pForm, discountValue: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div>
                  <label className="block mb-1">Final Price (₹)</label>
                  <input
                    type="number"
                    value={pForm.discountActive ? computedPreviewPrice : pForm.price}
                    disabled={pForm.discountActive}
                    onChange={(e) => setPForm({ ...pForm, price: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-[6px] border border-[#F5D0D8] bg-[#FFF7F8]"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pForm.discountActive}
                    onChange={(e) => setPForm({ ...pForm, discountActive: e.target.checked })}
                  />
                  Auto-apply discount
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pForm.isNewArrival}
                    onChange={(e) => setPForm({ ...pForm, isNewArrival: e.target.checked })}
                  />
                  New Arrival Badge
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pForm.isBestSeller}
                    onChange={(e) => setPForm({ ...pForm, isBestSeller: e.target.checked })}
                  />
                  Best Seller
                </label>
              </div>
            </div>

            {/* Volume / ml Variants */}
            <div className="bg-white border border-[#F5D0D8] rounded-[8px] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-[#B85D76] uppercase tracking-wider text-[10px]">
                  Volume / ml Variants (SKU, MRP, Price, Stock)
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setPForm({
                      ...pForm,
                      variants: [
                        ...pForm.variants,
                        { label: "100ml", size: "100ml", ml: 100, sku: "LXFX-100", mrp: pForm.mrp, price: pForm.price, stock: 30 },
                      ],
                    })
                  }
                  className="text-[11px] font-semibold text-[#B85D76] hover:underline cursor-pointer"
                >
                  + Add ml Option
                </button>
              </div>
              {pForm.variants.map((v, i) => (
                <div key={i} className="grid grid-cols-5 gap-2 items-center">
                  <input
                    value={v.size}
                    onChange={(e) => {
                      const next = [...pForm.variants];
                      next[i] = { ...v, size: e.target.value, label: e.target.value };
                      setPForm({ ...pForm, variants: next });
                    }}
                    placeholder="30ml"
                    className="px-2 py-1.5 rounded-[6px] border border-[#F5D0D8]"
                  />
                  <input
                    value={v.sku || ""}
                    onChange={(e) => {
                      const next = [...pForm.variants];
                      next[i] = { ...v, sku: e.target.value };
                      setPForm({ ...pForm, variants: next });
                    }}
                    placeholder="SKU"
                    className="px-2 py-1.5 rounded-[6px] border border-[#F5D0D8]"
                  />
                  <input
                    type="number"
                    value={v.mrp}
                    onChange={(e) => {
                      const next = [...pForm.variants];
                      next[i] = { ...v, mrp: Number(e.target.value) };
                      setPForm({ ...pForm, variants: next });
                    }}
                    placeholder="MRP"
                    className="px-2 py-1.5 rounded-[6px] border border-[#F5D0D8]"
                  />
                  <input
                    type="number"
                    value={v.price}
                    onChange={(e) => {
                      const next = [...pForm.variants];
                      next[i] = { ...v, price: Number(e.target.value) };
                      setPForm({ ...pForm, variants: next });
                    }}
                    placeholder="Price"
                    className="px-2 py-1.5 rounded-[6px] border border-[#F5D0D8]"
                  />
                  <input
                    type="number"
                    value={v.stock ?? 50}
                    onChange={(e) => {
                      const next = [...pForm.variants];
                      next[i] = { ...v, stock: Number(e.target.value) };
                      setPForm({ ...pForm, variants: next });
                    }}
                    placeholder="Stock"
                    className="px-2 py-1.5 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
              ))}
            </div>

            {/* Structured Copy Fields */}
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={pForm.description}
                  onChange={(e) => setPForm({ ...pForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-[6px] bg-white border border-[#F5D0D8]"
                />
              </div>

              {/* Dynamic Product Properties */}
              <div className="bg-white border border-[#F5D0D8] rounded-[8px] p-4 space-y-3">
                <p className="font-semibold text-[#B85D76] uppercase tracking-wider text-[10px]">
                  Dynamic Properties (Skin/Hair Type, Suitable For, Concerns &amp; Key Ingredients)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Skin / Hair Type (comma-separated)</label>
                    <input
                      value={pForm.skinHairTypesText}
                      onChange={(e) => setPForm({ ...pForm, skinHairTypesText: e.target.value })}
                      placeholder="Dry, Combination, Sensitive"
                      className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Suitable For</label>
                    <input
                      value={pForm.suitableFor}
                      onChange={(e) => setPForm({ ...pForm, suitableFor: e.target.value })}
                      placeholder="18 and above"
                      className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                    />
                  </div>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Targets Concerns (comma-separated)</label>
                  <input
                    value={pForm.concernsText}
                    onChange={(e) => setPForm({ ...pForm, concernsText: e.target.value })}
                    placeholder="Dryness, Dehydrated skin, Rough texture, Dullness"
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Key Ingredients (Name: Role — one per line)</label>
                  <textarea
                    rows={3}
                    value={pForm.ingredientsText}
                    onChange={(e) => setPForm({ ...pForm, ingredientsText: e.target.value })}
                    placeholder={"Hyaluronic Acid: Attracts and retains moisture\nAloe Vera Juice: Soothes and supports skin barrier"}
                    className="w-full px-3 py-2 rounded-[6px] border border-[#F5D0D8]"
                  />
                </div>

                {/* Refine By (Multi-Select) Quick Tags */}
                <div className="pt-2 border-t border-[#FCE8EE] space-y-2.5">
                  <p className="font-semibold text-[#B85D76] uppercase tracking-wider text-[10px]">
                    Refine By (Multi-Select Filter Properties)
                  </p>
                  <div>
                    <p className="text-[11px] font-semibold text-[#543740] mb-1">Formulation Claims</p>
                    <div className="flex flex-wrap gap-2">
                      {REFINE_CLAIMS.map((claim) => {
                        const checked = pForm.claimsList.includes(claim);
                        return (
                          <label
                            key={claim}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border text-[11px] cursor-pointer ${
                              checked
                                ? "bg-[#2B161C] text-white border-[#2B161C]"
                                : "bg-[#FFF7F8] text-[#543740] border-[#F5D0D8]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="hidden"
                              checked={checked}
                              onChange={() =>
                                setPForm((prev) => ({
                                  ...prev,
                                  claimsList: checked
                                    ? prev.claimsList.filter((c) => c !== claim)
                                    : [...prev.claimsList, claim],
                                }))
                              }
                            />
                            {claim}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#543740] mb-1">Quick Add Skin &amp; Hair Concerns</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[...REFINE_SKIN_CONCERNS, ...REFINE_HAIR_CONCERNS].map((tag) => {
                        const current = pForm.concernsText.split(",").map((s) => s.trim()).filter(Boolean);
                        const active = current.some((c) => c.toLowerCase() === tag.toLowerCase());
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              const next = active
                                ? current.filter((c) => c.toLowerCase() !== tag.toLowerCase())
                                : [...current, tag];
                              setPForm((prev) => ({ ...prev, concernsText: next.join(", ") }));
                            }}
                            className={`px-2 py-1 rounded-[6px] border text-[10px] font-medium cursor-pointer ${
                              active
                                ? "bg-[#B85D76] text-white border-[#B85D76]"
                                : "bg-white text-[#543740] border-[#F5D0D8]"
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#543740] mb-1">Quick Add Skin / Hair Types</p>
                    <div className="flex flex-wrap gap-1.5">
                      {REFINE_SKIN_HAIR_TYPES.map((tag) => {
                        const current = pForm.skinHairTypesText.split(",").map((s) => s.trim()).filter(Boolean);
                        const active = current.some((c) => c.toLowerCase() === tag.toLowerCase());
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => {
                              const next = active
                                ? current.filter((c) => c.toLowerCase() !== tag.toLowerCase())
                                : [...current, tag];
                              setPForm((prev) => ({ ...prev, skinHairTypesText: next.join(", ") }));
                            }}
                            className={`px-2 py-1 rounded-[6px] border text-[10px] font-medium cursor-pointer ${
                              active
                                ? "bg-[#2B161C] text-white border-[#2B161C]"
                                : "bg-white text-[#543740] border-[#F5D0D8]"
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">When to Use</label>
                  <textarea
                    rows={2}
                    value={pForm.whenToUse}
                    onChange={(e) => setPForm({ ...pForm, whenToUse: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] bg-white border border-[#F5D0D8]"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Benefits (one per line)</label>
                  <textarea
                    rows={2}
                    value={pForm.benefitsText}
                    onChange={(e) => setPForm({ ...pForm, benefitsText: e.target.value })}
                    className="w-full px-3 py-2 rounded-[6px] bg-white border border-[#F5D0D8]"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold block mb-1">Usage Routine</label>
                <textarea
                  rows={2}
                  value={pForm.usageRoutine}
                  onChange={(e) => setPForm({ ...pForm, usageRoutine: e.target.value })}
                  placeholder="Step 1: Cleanse... Step 2: Apply serum... Step 3: Seal with moisturizer"
                  className="w-full px-3 py-2 rounded-[6px] bg-white border border-[#F5D0D8]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-[#F5D0D8]">
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="px-4 py-2 rounded-[10px] bg-white border border-[#F5D0D8] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-[10px] bg-[#2B161C] text-white text-xs font-semibold cursor-pointer"
              >
                {editingProduct ? "Save Changes" : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
