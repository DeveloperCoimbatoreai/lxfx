import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const DEFAULT_SHIPPING_RATES = {
  coimbatore: 30,
  tamilNadu: 50,
  otherStates: 80,
};

export async function GET() {
  const row = await prisma.cmsContent.findUnique({ where: { key: "shipping_rates" } });
  if (row?.body) {
    try {
      const parsed = JSON.parse(row.body);
      return NextResponse.json({
        rates: {
          coimbatore: Number(parsed.coimbatore ?? DEFAULT_SHIPPING_RATES.coimbatore),
          tamilNadu: Number(parsed.tamilNadu ?? DEFAULT_SHIPPING_RATES.tamilNadu),
          otherStates: Number(parsed.otherStates ?? DEFAULT_SHIPPING_RATES.otherStates),
        },
      });
    } catch {
      // fallback
    }
  }
  return NextResponse.json({ rates: DEFAULT_SHIPPING_RATES });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  const rates = {
    coimbatore: Math.max(0, Number(body.coimbatore ?? 30)),
    tamilNadu: Math.max(0, Number(body.tamilNadu ?? 50)),
    otherStates: Math.max(0, Number(body.otherStates ?? 80)),
  };

  await prisma.cmsContent.upsert({
    where: { key: "shipping_rates" },
    update: {
      title: "Shipping Charges (PIN-Code Zones)",
      body: JSON.stringify(rates),
      category: "POLICY",
      status: "PUBLISHED",
      updatedBy: session.email,
    },
    create: {
      key: "shipping_rates",
      title: "Shipping Charges (PIN-Code Zones)",
      body: JSON.stringify(rates),
      category: "POLICY",
      status: "PUBLISHED",
      updatedBy: session.email,
    },
  });

  revalidatePath("/checkout");
  return NextResponse.json({ rates });
}
