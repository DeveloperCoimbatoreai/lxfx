import type { CartItem } from "@/context/StoreContext";

export interface ShippingRates {
  coimbatore: number;
  tamilNadu: number;
  otherStates: number;
}

export const DEFAULT_SHIPPING_RATES: ShippingRates = {
  coimbatore: 30,
  tamilNadu: 50,
  otherStates: 80,
};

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
  static calculateShippingByPin(
    pinCode: string,
    rates: ShippingRates = DEFAULT_SHIPPING_RATES
  ): ShippingEstimate {
    const clean = pinCode.trim();
    if (!/^\d{6}$/.test(clean)) {
      return {
        fee: rates.otherStates,
        zone: "Other States (Enter 6-digit PIN)",
        validPin: false,
      };
    }
    const prefix3 = Number(clean.slice(0, 3));

    if (prefix3 === 641) {
      return { fee: rates.coimbatore, zone: "Coimbatore Region", validPin: true };
    }
    if (prefix3 >= 600 && prefix3 <= 643) {
      return { fee: rates.tamilNadu, zone: "Other Districts in Tamil Nadu", validPin: true };
    }
    return { fee: rates.otherStates, zone: "Other States (India)", validPin: true };
  }

  static calculateTotals(
    items: CartItem[],
    promoCode: string,
    pinCode = "",
    rates: ShippingRates = DEFAULT_SHIPPING_RATES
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
    const ship = this.calculateShippingByPin(pinCode, rates);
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
