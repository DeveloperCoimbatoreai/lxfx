"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { ProductDTO } from "@/lib/types";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  size: string;
  price: number;
  mrp: number;
  image: string;
  quantity: number;
  isCombo?: boolean;
}

export interface AuthUser {
  userId: string;
  email: string;
  name: string;
  role: "ADMIN" | "CUSTOMER";
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: ProductDTO[];
  cartOpen: boolean;
  searchOpen: boolean;
  quickViewProduct: ProductDTO | null;
  toast: string | null;
  user: AuthUser | null;
  promoCode: string;
  setPromoCode: (code: string) => void;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setQuickViewProduct: (product: ProductDTO | null) => void;
  addToCart: (product: ProductDTO, size?: string, price?: number, mrp?: number, qty?: number) => void;
  updateQty: (productId: string, size: string, delta: number) => void;
  removeFromCart: (productId: string, size: string) => void;
  clearCart: () => void;
  toggleWishlist: (product: ProductDTO) => void;
  isWishlisted: (productId: string) => boolean;
  showToast: (msg: string) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  subtotal: number;
  mrpTotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  cartCount: number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<ProductDTO[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [hydrated, setHydrated] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2800);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("lxfx_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWishlist = localStorage.getItem("lxfx_wishlist");
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch {
      // ignore
    }
    setHydrated(true);
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("lxfx_cart", JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("lxfx_wishlist", JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  const addToCart = useCallback(
    (product: ProductDTO, size?: string, price?: number, mrp?: number, qty = 1) => {
      const itemSize = size || product.size;
      const itemPrice = price ?? product.price;
      const itemMrp = mrp ?? product.mrp;

      setCart((prev) => {
        const existing = prev.find((i) => i.productId === product.id && i.size === itemSize);
        if (existing) {
          return prev.map((i) =>
            i.productId === product.id && i.size === itemSize
              ? { ...i, quantity: i.quantity + qty }
              : i
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            size: itemSize,
            price: itemPrice,
            mrp: itemMrp,
            image: product.image,
            quantity: qty,
            isCombo: product.isCombo,
          },
        ];
      });
      showToast(`Added ${product.name} to bag`);
      setCartOpen(true);
    },
    [showToast]
  );

  const updateQty = useCallback((productId: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.productId === productId && i.size === size
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId: string, size: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode("");
  }, []);

  const toggleWishlist = useCallback((product: ProductDTO) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      }
      return [...prev, product];
    });
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.some((p) => p.id === productId),
    [wishlist]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    showToast("Signed out");
  }, [showToast]);

  const subtotal = cart.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const mrpTotal = cart.reduce((acc, i) => acc + i.mrp * i.quantity, 0);
  const code = promoCode.trim().toUpperCase();
  let discount = 0;
  if (code === "GLOW10") discount = Math.round(subtotal * 0.1);
  else if (code === "LXFX15" && subtotal >= 1499) discount = Math.round(subtotal * 0.15);
  else if (code === "FIRST200" && subtotal >= 999) discount = 200;

  const afterDiscount = Math.max(0, subtotal - discount);
  const shippingFee = afterDiscount === 0 || afterDiscount >= 999 ? 0 : 79;
  const total = afterDiscount + shippingFee;
  const cartCount = cart.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        cartOpen,
        searchOpen,
        quickViewProduct,
        toast,
        user,
        promoCode,
        setPromoCode,
        setCartOpen,
        setSearchOpen,
        setQuickViewProduct,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        showToast,
        refreshUser,
        logout,
        subtotal,
        mrpTotal,
        discount,
        shippingFee,
        total,
        cartCount,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
