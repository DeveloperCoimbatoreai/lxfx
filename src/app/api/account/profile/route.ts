import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession, signSession, setSessionCookie } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      avatar: true,
      role: true,
      notifyOrders: true,
      notifyOffers: true,
      createdAt: true,
      addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const orders = await prisma.order.findMany({
    where: {
      OR: [{ userId: user.id }, { customerEmail: user.email }],
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const totalOrders = orders.length;
  const totalProductsPurchased = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);
  const totalSpent = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  return NextResponse.json({
    profile: user,
    orders,
    summary: {
      totalOrders,
      totalProductsPurchased,
      totalSpent,
    },
  });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const body = await req.json();
  const data: Record<string, unknown> = {};

  if (body.name !== undefined && String(body.name).trim()) {
    data.name = String(body.name).trim();
  }
  if (body.email !== undefined && String(body.email).trim()) {
    const normalizedEmail = String(body.email).trim().toLowerCase();
    const conflict = await prisma.user.findFirst({
      where: { email: normalizedEmail, NOT: { id: session.userId } },
    });
    if (conflict) {
      return NextResponse.json({ error: "Email is already in use" }, { status: 409 });
    }
    data.email = normalizedEmail;
  }
  if (body.phone !== undefined) {
    data.phone = String(body.phone).trim() || null;
  }
  if (body.avatar !== undefined) {
    data.avatar = String(body.avatar).trim() || null;
  }
  if (body.notifyOrders !== undefined) {
    data.notifyOrders = Boolean(body.notifyOrders);
  }
  if (body.notifyOffers !== undefined) {
    data.notifyOffers = Boolean(body.notifyOffers);
  }
  if (body.newPassword && String(body.newPassword).length >= 6) {
    data.passwordHash = await bcrypt.hash(String(body.newPassword), 10);
  }

  const updated = await prisma.user.update({
    where: { id: session.userId },
    data,
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      avatar: true,
      role: true,
      notifyOrders: true,
      notifyOffers: true,
    },
  });

  const token = await signSession({
    userId: updated.id,
    email: updated.email,
    name: updated.name,
    role: updated.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
  });
  await setSessionCookie(token);

  return NextResponse.json({ profile: updated });
}
