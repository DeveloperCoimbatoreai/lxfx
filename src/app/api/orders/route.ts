import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderNumber = searchParams.get("orderNumber")?.trim();

  if (orderNumber) {
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ order });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.role === "ADMIN") {
    const orders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ orders });
  }

  const orders = await prisma.order.findMany({
    where: { OR: [{ userId: session.userId }, { customerEmail: session.email }] },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const session = await getSession();

  const {
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    city,
    state,
    pinCode,
    deliveryNotes,
    paymentMethod,
    promoCode,
    items,
  } = body;

  if (!customerName || !customerEmail || !customerPhone || !shippingAddress || !city || !state || !pinCode) {
    return NextResponse.json({ error: "Missing required shipping details" }, { status: 400 });
  }
  if (!/^\d{6}$/.test(String(pinCode))) {
    return NextResponse.json({ error: "Please enter a valid 6-digit Indian PIN code" }, { status: 400 });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  let subtotal = 0;
  const orderItemsData: Array<{
    productId: string;
    name: string;
    size: string;
    price: number;
    quantity: number;
    image: string;
  }> = [];

  for (const item of items) {
    const dbProduct = await prisma.product.findUnique({ where: { id: item.productId } });
    if (!dbProduct) continue;
    const unitPrice = Number(item.price) || dbProduct.price;
    const qty = Math.max(1, Number(item.quantity) || 1);
    subtotal += unitPrice * qty;
    orderItemsData.push({
      productId: dbProduct.id,
      name: dbProduct.name,
      size: item.size || dbProduct.size,
      price: unitPrice,
      quantity: qty,
      image: dbProduct.image,
    });
  }

  if (orderItemsData.length === 0) {
    return NextResponse.json({ error: "No valid products in cart" }, { status: 400 });
  }

  let discount = 0;
  const code = String(promoCode || "").trim().toUpperCase();
  if (code === "GLOW10") {
    discount = Math.round(subtotal * 0.1);
  } else if (code === "LXFX15" && subtotal >= 1499) {
    discount = Math.round(subtotal * 0.15);
  } else if (code === "FIRST200" && subtotal >= 999) {
    discount = 200;
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const cleanPin = String(pinCode).trim();
  const prefix3 = Number(cleanPin.slice(0, 3));
  const prefix2 = Number(cleanPin.slice(0, 2));
  let shippingFee = 119;
  if (prefix3 === 641) shippingFee = 49;
  else if (prefix3 >= 600 && prefix3 <= 643) shippingFee = 69;
  else if ((prefix3 >= 500 && prefix3 <= 599) || (prefix3 >= 670 && prefix3 <= 695)) shippingFee = 89;
  else if (prefix2 === 18 || prefix2 === 19 || prefix2 === 78 || prefix2 === 79) shippingFee = 149;
  const total = afterDiscount + shippingFee;

  const orderNumber = `LXFX-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId: session?.userId || null,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      state,
      pinCode,
      deliveryNotes: deliveryNotes || null,
      paymentMethod: "UPI",
      paymentStatus: "PAID",
      status: "Pending",
      subtotal,
      discount,
      promoCode: discount > 0 ? code : null,
      shippingFee,
      total,
      items: { create: orderItemsData },
    },
    include: { items: true },
  });

  // Decrement stock
  for (const item of orderItemsData) {
    await prisma.product.update({
      where: { id: item.productId },
      data: { stock: { decrement: item.quantity } },
    });
  }

  return NextResponse.json({ order }, { status: 201 });
}
