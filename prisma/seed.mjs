import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { individualProducts } from "./seed-products.mjs";
import { comboProducts } from "./seed-combos.mjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding LXFX Cosmetics database...");

  // 1. Seed Users (Admin + Demo Customer)
  const adminHash = await bcrypt.hash("admin123", 10);
  const customerHash = await bcrypt.hash("customer123", 10);

  await prisma.user.upsert({
    where: { email: "admin@lxfxcosmetics.com" },
    update: {},
    create: {
      email: "admin@lxfxcosmetics.com",
      name: "LXFX Admin",
      passwordHash: adminHash,
      role: "ADMIN",
      phone: "+91 98765 43210",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "priya@example.com" },
    update: {},
    create: {
      email: "priya@example.com",
      name: "Priya Sharma",
      passwordHash: customerHash,
      role: "CUSTOMER",
      phone: "+91 98401 22334",
    },
  });

  // 2. Seed all 64 Products & Combos
  const allProducts = [...individualProducts, ...comboProducts];
  const createdProducts = {};

  for (const p of allProducts) {
    const record = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        subtitle: p.subtitle || null,
        category: p.category,
        subCategory: p.subCategory || null,
        size: p.size,
        variantsJson: p.variants ? JSON.stringify(p.variants) : null,
        price: p.price,
        mrp: p.mrp,
        rating: p.rating ?? 4.8,
        reviewCount: p.reviewCount ?? 150,
        stock: p.stock ?? 50,
        isBestSeller: Boolean(p.isBestSeller),
        isCombo: Boolean(p.isCombo),
        image: p.image,
        hoverImage: p.hoverImage || null,
        description: p.description,
        claimsJson: JSON.stringify(p.claims || []),
        skinHairTypesJson: JSON.stringify(p.skinHairTypes || []),
        concernsJson: JSON.stringify(p.concerns || []),
        suitableFor: p.suitableFor || "18 and above",
        ingredientsJson: JSON.stringify(p.ingredients || []),
        benefitsJson: JSON.stringify(p.benefits || []),
        howToUse: p.howToUse,
        whenToUse: p.whenToUse,
        precautions: p.precautions || null,
        comboItemsJson: p.comboItems ? JSON.stringify(p.comboItems) : null,
      },
      create: {
        slug: p.slug,
        name: p.name,
        subtitle: p.subtitle || null,
        category: p.category,
        subCategory: p.subCategory || null,
        size: p.size,
        variantsJson: p.variants ? JSON.stringify(p.variants) : null,
        price: p.price,
        mrp: p.mrp,
        rating: p.rating ?? 4.8,
        reviewCount: p.reviewCount ?? 150,
        stock: p.stock ?? 50,
        isBestSeller: Boolean(p.isBestSeller),
        isCombo: Boolean(p.isCombo),
        image: p.image,
        hoverImage: p.hoverImage || null,
        description: p.description,
        claimsJson: JSON.stringify(p.claims || []),
        skinHairTypesJson: JSON.stringify(p.skinHairTypes || []),
        concernsJson: JSON.stringify(p.concerns || []),
        suitableFor: p.suitableFor || "18 and above",
        ingredientsJson: JSON.stringify(p.ingredients || []),
        benefitsJson: JSON.stringify(p.benefits || []),
        howToUse: p.howToUse,
        whenToUse: p.whenToUse,
        precautions: p.precautions || null,
        comboItemsJson: p.comboItems ? JSON.stringify(p.comboItems) : null,
      },
    });
    createdProducts[p.slug] = record;
  }

  console.log(`Seeded ${allProducts.length} products & combos.`);

  // 3. Seed realistic sample orders if none exist
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const p1 = createdProducts["hyaluronic-acid-face-serum"];
    const p2 = createdProducts["sunscreen-gel-spf-50"];
    const p3 = createdProducts["hydration-protection-combo"];
    const p4 = createdProducts["hair-growth-shampoo-hair-growth-serum-combo"];
    const p5 = createdProducts["niacinamide-10-serum"];

    const sampleOrders = [
      {
        orderNumber: "LXFX-2026-1001",
        userId: customer.id,
        customerName: "Priya Sharma",
        customerEmail: "priya@example.com",
        customerPhone: "+91 98401 22334",
        shippingAddress: "42, Rose Garden Residency, Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pinCode: "560038",
        paymentMethod: "UPI",
        paymentStatus: "PAID",
        status: "Delivered",
        trackingNumber: "BLUEDART-88492014",
        subtotal: 1698,
        discount: 170,
        promoCode: "GLOW10",
        shippingFee: 0,
        total: 1528,
        items: [
          { productId: p1.id, name: p1.name, size: p1.size, price: p1.price, quantity: 1, image: p1.image },
          { productId: p2.id, name: p2.name, size: p2.size, price: p2.price, quantity: 1, image: p2.image },
        ],
      },
      {
        orderNumber: "LXFX-2026-1002",
        customerName: "Ananya Nair",
        customerEmail: "ananya.nair@example.com",
        customerPhone: "+91 98204 55112",
        shippingAddress: "14B, Sea View Towers, Bandra West",
        city: "Mumbai",
        state: "Maharashtra",
        pinCode: "400050",
        paymentMethod: "CARD",
        paymentStatus: "PAID",
        status: "Shipped",
        trackingNumber: "DELHIVERY-44910283",
        subtotal: 1849,
        discount: 0,
        shippingFee: 0,
        total: 1849,
        items: [
          { productId: p3.id, name: p3.name, size: p3.size, price: p3.price, quantity: 1, image: p3.image },
        ],
      },
      {
        orderNumber: "LXFX-2026-1003",
        customerName: "Meera Krishnan",
        customerEmail: "meera.k@example.com",
        customerPhone: "+91 94430 77881",
        shippingAddress: "78, Race Course Road",
        city: "Coimbatore",
        state: "Tamil Nadu",
        pinCode: "641018",
        paymentMethod: "UPI",
        paymentStatus: "PAID",
        status: "Packed",
        trackingNumber: "LXFX-TRK-9021",
        subtotal: 2498,
        discount: 250,
        promoCode: "GLOW10",
        shippingFee: 0,
        total: 2248,
        items: [
          { productId: p4.id, name: p4.name, size: p4.size, price: p4.price, quantity: 1, image: p4.image },
          { productId: p5.id, name: p5.name, size: p5.size, price: p5.price, quantity: 1, image: p5.image },
        ],
      },
    ];

    for (const o of sampleOrders) {
      await prisma.order.create({
        data: {
          orderNumber: o.orderNumber,
          userId: o.userId || null,
          customerName: o.customerName,
          customerEmail: o.customerEmail,
          customerPhone: o.customerPhone,
          shippingAddress: o.shippingAddress,
          city: o.city,
          state: o.state,
          pinCode: o.pinCode,
          paymentMethod: o.paymentMethod,
          paymentStatus: o.paymentStatus,
          status: o.status,
          trackingNumber: o.trackingNumber,
          subtotal: o.subtotal,
          discount: o.discount,
          promoCode: o.promoCode || null,
          shippingFee: o.shippingFee,
          total: o.total,
          items: { create: o.items },
        },
      });
    }
    console.log("Seeded 3 sample orders.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
