import type { CartItem } from "@/context/StoreContext";

export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 79;

export interface CartTotals {
  subtotal: number;
  mrpTotal: number;
  mrpSavings: number;
  discount: number;
  shippingFee: number;
  total: number;
  freeShippingRemaining: number;
  freeShippingProgress: number;
}

export class CartModel {
  static calculateTotals(items: CartItem[], promoCode: string): CartTotals {
    const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const mrpTotal = items.reduce((acc, i) => acc + i.mrp * i.quantity, 0);
    const mrpSavings = Math.max(0, mrpTotal - subtotal);

    const code = promoCode.trim().toUpperCase();
    let discount = 0;
    if (code === "GLOW10") discount = Math.round(subtotal * 0.1);
    else if (code === "LXFX15" && subtotal >= 1499) discount = Math.round(subtotal * 0.15);
    else if (code === "FIRST200" && subtotal >= 999) discount = 200;

    const afterDiscount = Math.max(0, subtotal - discount);
    const shippingFee =
      afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE;
    const total = afterDiscount + shippingFee;
    const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);
    const freeShippingProgress = Math.min(
      100,
      (afterDiscount / FREE_SHIPPING_THRESHOLD) * 100
    );

    return {
      subtotal,
      mrpTotal,
      mrpSavings,
      discount,
      shippingFee,
      total,
      freeShippingRemaining,
      freeShippingProgress,
    };
  }
}
