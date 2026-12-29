import type { CartItem } from "@/context/StoreContext";

export interface ShippingEstimate {
  fee: number;
  zone: string;
  validPin: boolean;
}

export interface CartTotals {
  subtotal: number;
  mrpTotal: number;
  mrpSavings: number;
  discount: number;
  shippingFee: number;
  shippingZone: string;
  total: number;
}

export class CartModel {
  static calculateShippingByPin(pinCode: string): ShippingEstimate {
    const clean = pinCode.trim();
    if (!/^\d{6}$/.test(clean)) {
      return { fee: 99, zone: "Standard India (Enter 6-digit PIN)", validPin: false };
    }
    const prefix3 = Number(clean.slice(0, 3));
    const prefix2 = Number(clean.slice(0, 2));

    if (prefix3 === 641) {
      return { fee: 49, zone: "Coimbatore Local", validPin: true };
    }
    if (prefix3 >= 600 && prefix3 <= 643) {
      return { fee: 69, zone: "Tamil Nadu", validPin: true };
    }
    if ((prefix3 >= 500 && prefix3 <= 599) || (prefix3 >= 670 && prefix3 <= 695)) {
      return { fee: 89, zone: "South India", validPin: true };
    }
    if (prefix2 === 18 || prefix2 === 19 || prefix2 === 78 || prefix2 === 79) {
      return { fee: 149, zone: "North-East / J&K", validPin: true };
    }
    return { fee: 119, zone: "Rest of India", validPin: true };
  }

  static calculateTotals(
    items: CartItem[],
    promoCode: string,
    pinCode = ""
  ): CartTotals {
    const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const mrpTotal = items.reduce((acc, i) => acc + i.mrp * i.quantity, 0);
    const mrpSavings = Math.max(0, mrpTotal - subtotal);

    const code = promoCode.trim().toUpperCase();
    let discount = 0;
    if (code === "GLOW10") discount = Math.round(subtotal * 0.1);
    else if (code === "LXFX15" && subtotal >= 1499) discount = Math.round(subtotal * 0.15);
    else if (code === "FIRST200" && subtotal >= 999) discount = 200;

    const afterDiscount = Math.max(0, subtotal - discount);
    const ship = this.calculateShippingByPin(pinCode);
    const shippingFee = items.length === 0 ? 0 : ship.fee;
    const total = afterDiscount + shippingFee;

    return {
      subtotal,
      mrpTotal,
      mrpSavings,
      discount,
      shippingFee,
      shippingZone: ship.zone,
      total,
    };
  }
}
