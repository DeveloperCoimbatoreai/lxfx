import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { email } = await req.json();
  if (!email || !String(email).includes("@")) {
    return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
  }
  await prisma.newsletterSubscriber.upsert({
    where: { email: String(email).toLowerCase() },
    update: {},
    create: { email: String(email).toLowerCase() },
  });
  return NextResponse.json({ ok: true });
}
