import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signSession, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { name, email, password, phone } = await req.json();
  if (!name || !email || !password) {
    return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
  }

  const normalizedEmail = String(email).toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(String(password), 10);
  const user = await prisma.user.create({
    data: {
      name: String(name),
      email: normalizedEmail,
      passwordHash,
      phone: phone ? String(phone) : null,
      role: "CUSTOMER",
    },
  });

  const payload = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: "CUSTOMER" as const,
  };
  const token = await signSession(payload);
  await setSessionCookie(token);

  return NextResponse.json({ user: payload }, { status: 201 });
}
