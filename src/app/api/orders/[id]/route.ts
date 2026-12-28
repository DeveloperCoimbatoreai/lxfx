import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (body.status !== undefined) data.status = body.status;
  if (body.trackingNumber !== undefined) data.trackingNumber = body.trackingNumber;
  if (body.paymentStatus !== undefined) data.paymentStatus = body.paymentStatus;

  const order = await prisma.order.update({
    where: { id },
    data,
    include: { items: true },
  });

  return NextResponse.json({ order });
}
