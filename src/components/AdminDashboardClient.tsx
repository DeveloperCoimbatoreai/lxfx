"use client";

import React, { useState } from "react";
import {
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  Plus,
  Search,
  Edit3,
  Archive,
  X,
  FileText,
} from "lucide-react";
import type { ProductDTO } from "@/lib/types";
import { formatINR } from "@/lib/types";
import { useStore } from "@/context/StoreContext";

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pinCode: string;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  trackingNumber: string | null;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  createdAt: string;
  items: Array<{
    id: string;
    name: string;
    size: string;
    price: number;
    quantity: number;
    image: string;
  }>;
}

const STATUSES = ["Pending", "Packed", "Shipped", "Delivered", "Cancelled"];

export function AdminDashboardClient({
  initialProducts,
  initialOrders,
}: {
  initialProducts: ProductDTO[];
  initialOrders: AdminOrder[];
}) {
  const { showToast } = useStore();
  const [tab, setTab] = useState<"products" | "orders">("products");
  const [products, setProducts] = useState(initialProducts);
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Partial<ProductDTO> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<AdminOrder | null>(null);

  // KPIs
  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((acc, o) => acc + o.total, 0);
  const avgOrderValue = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;
  const lowStockCount = products.filter((p) => !p.isArchived && p.stock < 35).length;

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  const filteredOrders = orders.filter(
    (o) =>
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.status.toLowerCase().includes(search.toLowerCase())
  );

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (isNew) {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        const { product } = await res.json();
        setProducts((prev) => [product, ...prev]);
        showToast("Product created!");
        setEditing(null);
      }
    } else if (editing.id) {
      const res = await fetch(`/api/products/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        const { product } = await res.json();
        setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)));
        showToast("Product updated!");
        setEditing(null);
      }
    }
  }

  async function toggleArchive(p: ProductDTO) {
    const res = await fetch(`/api/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: !p.isArchived }),
    });
    if (res.ok) {
      const { product } = await res.json();
      setProducts((prev) => prev.map((x) => (x.id === product.id ? product : x)));
      showToast(product.isArchived ? "Product archived" : "Product restored");
    }
  }

  async function updateOrder(orderId: string, patch: { status?: string; trackingNumber?: string }) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const { order } = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, ...order } : o)));
      showToast(`Order ${order.orderNumber} updated`);
    }
  }

  return (
    <div className="max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B85D76] font-semibold">
            LXFX Operations
          </p>
          <h1 className="font-editorial text-4xl text-[#2B161C] mt-1">Admin Dashboard</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setEditing({
              name: "",
              category: "Skincare",
              size: "30ml",
              price: 799,
              mrp: 999,
              stock: 50,
              image: "/images/products/hyaluronic-serum.jpg",
              description: "",
              howToUse: "",
              whenToUse: "AM & PM",
              isBestSeller: false,
            });
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold hover:bg-[#4A2530]"
        >
          <Plus className="w-4 h-4" /> Add Product / Combo
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Revenue", value: formatINR(totalRevenue), icon: IndianRupee },
          { label: "Total Orders", value: String(orders.length), icon: ShoppingBag },
          { label: "Avg. Order Value", value: formatINR(avgOrderValue), icon: TrendingUp },
          { label: "Low-Stock Alerts (<35)", value: String(lowStockCount), icon: AlertTriangle },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-[#FFF0F3] rounded-2xl p-5 border border-[#F5D0D8] flex items-center justify-between"
            >
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#8A626D] font-semibold">
                  {kpi.label}
                </p>
                <p className="font-editorial text-3xl font-semibold text-[#2B161C] mt-1">
                  {kpi.value}
                </p>
              </div>
              <div className="w-11 h-11 rounded-full bg-[#FFF7F8] border border-[#F3C8D2] flex items-center justify-center">
                <Icon className="w-5 h-5 text-[#B85D76]" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F3C8D2] pb-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("products")}
            className={`px-5 py-2 rounded-full text-xs font-semibold ${
              tab === "products"
                ? "bg-[#2B161C] text-[#FFF7F8]"
                : "bg-[#FFF0F3] text-[#593A43]"
            }`}
          >
            Products & Combos ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`px-5 py-2 rounded-full text-xs font-semibold ${
              tab === "orders"
                ? "bg-[#2B161C] text-[#FFF7F8]"
                : "bg-[#FFF0F3] text-[#593A43]"
            }`}
          >
            Orders ({orders.length})
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#8E8279] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tab === "products" ? "Search products..." : "Search order # or customer..."}
            className="pl-9 pr-4 py-2 rounded-full bg-[#FFF0F3] border border-[#EFC0CB] text-xs w-64 focus:outline-none"
          />
        </div>
      </div>

      {/* Products Table */}
      {tab === "products" && (
        <div className="bg-[#FFF0F3] rounded-2xl border border-[#F5D0D8] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FFE4EA] text-[#664650] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Price / MRP</th>
                <th className="p-3.5">Stock</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5D0D8]">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-[#FFF7F8]/60">
                  <td className="p-3.5 flex items-center gap-3">
                    <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-white" />
                    <div>
                      <p className="font-semibold text-[#2B161C]">{p.name}</p>
                      <p className="text-[11px] text-[#8A626D]">{p.size}</p>
                    </div>
                  </td>
                  <td className="p-3.5 text-[#593A43]">{p.category}</td>
                  <td className="p-3.5">
                    <span className="font-bold text-[#2B161C]">{formatINR(p.price)}</span>{" "}
                    <span className="text-[#8E8279] line-through">{formatINR(p.mrp)}</span>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        p.stock < 35
                          ? "bg-[#FDF0EE] text-[#8F3530]"
                          : "bg-[#E9F3EC] text-[#2E5E3E]"
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="p-3.5">
                    {p.isArchived ? (
                      <span className="text-[#8E8279]">Archived</span>
                    ) : p.isBestSeller ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#2B161C] text-white text-[10px]">
                        Best Seller
                      </span>
                    ) : (
                      <span className="text-[#2E5E3E]">Active</span>
                    )}
                  </td>
                  <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setEditing(p);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF7F8] border border-[#EBBAC6] hover:border-[#B85D76]"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleArchive(p)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF7F8] border border-[#EBBAC6] hover:text-[#8F3530]"
                    >
                      <Archive className="w-3 h-3" /> {p.isArchived ? "Restore" : "Archive"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Orders Table */}
      {tab === "orders" && (
        <div className="bg-[#FFF0F3] rounded-2xl border border-[#F5D0D8] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FFE4EA] text-[#664650] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">Order #</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Tracking #</th>
                <th className="p-3.5 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5D0D8]">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-[#FFF7F8]/60">
                  <td className="p-3.5 font-mono font-semibold text-[#2B161C]">{o.orderNumber}</td>
                  <td className="p-3.5">
                    <p className="font-semibold text-[#2B161C]">{o.customerName}</p>
                    <p className="text-[11px] text-[#8A626D]">{o.city}, {o.pinCode}</p>
                  </td>
                  <td className="p-3.5 font-bold">{formatINR(o.total)}</td>
                  <td className="p-3.5">
                    <select
                      value={o.status}
                      onChange={(e) => updateOrder(o.id, { status: e.target.value })}
                      className="px-2.5 py-1 rounded-full bg-[#FFF7F8] border border-[#EBBAC6] text-xs font-medium"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3.5">
                    <input
                      defaultValue={o.trackingNumber || ""}
                      placeholder="Add tracking #"
                      onBlur={(e) => {
                        if (e.target.value !== (o.trackingNumber || "")) {
                          updateOrder(o.id, { trackingNumber: e.target.value });
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#FFF7F8] border border-[#EBBAC6] text-xs w-40"
                    />
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(o)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#2B161C] text-[#FFF7F8] text-[11px]"
                    >
                      <FileText className="w-3 h-3" /> Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit / Create Product Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setEditing(null)} />
          <form
            onSubmit={saveProduct}
            className="relative w-full max-w-xl bg-[#FFF7F8] rounded-3xl p-6 shadow-2xl border border-[#F3C8D2] max-h-[90vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#F3C8D2]">
              <h2 className="font-editorial text-2xl">{isNew ? "Add Product" : "Edit Product"}</h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="block font-medium mb-1">Product Name</label>
                <input
                  required
                  value={editing.name || ""}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F3] border border-[#EBBAC6]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Category</label>
                <select
                  value={editing.category || "Skincare"}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F3] border border-[#EBBAC6]"
                >
                  {["Skincare", "Body Care", "Lip & Wellness", "Hair Care", "Face Care Combos", "Hair Combos"].map(
                    (c) => (
                      <option key={c} value={c}>{c}</option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Size</label>
                <input
                  value={editing.size || ""}
                  onChange={(e) => setEditing({ ...editing, size: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F3] border border-[#EBBAC6]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Selling Price (₹)</label>
                <input
                  type="number"
                  required
                  value={editing.price ?? 0}
                  onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F3] border border-[#EBBAC6]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">MRP (₹)</label>
                <input
                  type="number"
                  required
                  value={editing.mrp ?? 0}
                  onChange={(e) => setEditing({ ...editing, mrp: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F3] border border-[#EBBAC6]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Stock</label>
                <input
                  type="number"
                  value={editing.stock ?? 50}
                  onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F3] border border-[#EBBAC6]"
                />
              </div>
              <div className="flex items-center gap-2 pt-5">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isBestSeller)}
                  onChange={(e) => setEditing({ ...editing, isBestSeller: e.target.checked })}
                  className="accent-[#2B161C]"
                />
                <label className="font-medium">Best Seller Badge</label>
              </div>
              <div className="col-span-2">
                <label className="block font-medium mb-1">Image Path</label>
                <input
                  value={editing.image || ""}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F3] border border-[#EBBAC6]"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-medium mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editing.description || ""}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F3] border border-[#EBBAC6]"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-medium mb-1">How to Use</label>
                <textarea
                  rows={2}
                  value={editing.howToUse || ""}
                  onChange={(e) => setEditing({ ...editing, howToUse: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#FFF0F3] border border-[#EBBAC6]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#F3C8D2]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-full border border-[#EBBAC6] text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-[#2B161C] text-[#FFF7F8] text-xs font-semibold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Invoice Modal */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setInvoiceOrder(null)} />
          <div className="relative w-full max-w-lg bg-[#FFF7F8] rounded-3xl p-6 shadow-2xl border border-[#F3C8D2] space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#F3C8D2]">
              <div>
                <p className="font-editorial text-2xl">LXFX Cosmetics Invoice</p>
                <p className="text-[#8A626D] font-mono">{invoiceOrder.orderNumber}</p>
              </div>
              <button type="button" onClick={() => setInvoiceOrder(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-[#2B161C]">{invoiceOrder.customerName}</p>
              <p className="text-[#664650]">{invoiceOrder.shippingAddress}</p>
              <p className="text-[#664650]">
                {invoiceOrder.city}, {invoiceOrder.state} — {invoiceOrder.pinCode}
              </p>
              <p className="text-[#664650]">{invoiceOrder.customerPhone} • {invoiceOrder.customerEmail}</p>
            </div>
            <div className="border-y border-[#F3C8D2] py-3 space-y-2">
              {invoiceOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>{item.name} ({item.size}) × {item.quantity}</span>
                  <span className="font-semibold">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1 text-right">
              <p>Subtotal: {formatINR(invoiceOrder.subtotal)}</p>
              {invoiceOrder.discount > 0 && <p className="text-[#2E5E3E]">Discount: -{formatINR(invoiceOrder.discount)}</p>}
              <p>Shipping: {invoiceOrder.shippingFee === 0 ? "FREE" : formatINR(invoiceOrder.shippingFee)}</p>
              <p className="text-base font-bold text-[#2B161C] pt-1">Total: {formatINR(invoiceOrder.total)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
