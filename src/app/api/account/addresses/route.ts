import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const body = await req.json();
  if (!body.fullName?.trim() || !body.addressLine?.trim() || !body.pinCode?.trim()) {
    return NextResponse.json(
      { error: "Full name, address line, and PIN code are required" },
      { status: 400 }
    );
  }

  const isDefault = Boolean(body.isDefault);
  if (isDefault) {
    await prisma.address.updateMany({
      where: { userId: session.userId },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.create({
    data: {
      userId: session.userId,
      label: body.label?.trim() || "Home",
      fullName: body.fullName.trim(),
      phone: body.phone?.trim() || "",
      addressLine: body.addressLine.trim(),
      city: body.city?.trim() || "Coimbatore",
      state: body.state?.trim() || "Tamil Nadu",
      pinCode: body.pinCode.trim(),
      isDefault,
    },
  });

  return NextResponse.json({ address }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "Address id is required" }, { status: 400 });
  }

  const existing = await prisma.address.findFirst({
    where: { id: body.id, userId: session.userId },
  });
  if (!existing) {
    return NextResponse.json({ error: "Address not found" }, { status: 404 });
  }

  if (body.isDefault) {
    await prisma.address.updateMany({
      where: { userId: session.userId },
      data: { isDefault: false },
    });
  }

  const address = await prisma.address.update({
    where: { id: body.id },
    data: {
      ...(body.label !== undefined && { label: body.label }),
      ...(body.fullName !== undefined && { fullName: body.fullName }),
      ...(body.phone !== undefined && { phone: body.phone }),
      ...(body.addressLine !== undefined && { addressLine: body.addressLine }),
      ...(body.city !== undefined && { city: body.city }),
      ...(body.state !== undefined && { state: body.state }),
      ...(body.pinCode !== undefined && { pinCode: body.pinCode }),
      ...(body.isDefault !== undefined && { isDefault: Boolean(body.isDefault) }),
    },
  });

  return NextResponse.json({ address });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Address id is required" }, { status: 400 });
  }

  await prisma.address.deleteMany({ where: { id, userId: session.userId } });
  return NextResponse.json({ deleted: true });
}
