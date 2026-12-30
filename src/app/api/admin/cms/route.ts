import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const items = await prisma.cmsContent.findMany({
    orderBy: [{ category: "asc" }, { key: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  if (!body.key?.trim() || !body.title?.trim() || !body.body?.trim()) {
    return NextResponse.json({ error: "Key, title, and body are required" }, { status: 400 });
  }
  const item = await prisma.cmsContent.upsert({
    where: { key: body.key.trim() },
    update: {
      category: body.category || "BRAND",
      title: body.title.trim(),
      body: body.body.trim(),
      status: body.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
      updatedBy: session.email,
    },
    create: {
      key: body.key.trim(),
      category: body.category || "BRAND",
      title: body.title.trim(),
      body: body.body.trim(),
      status: body.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
      updatedBy: session.email,
    },
  });
  revalidatePath("/");
  revalidatePath("/collections");
  return NextResponse.json({ item }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "CMS item id is required" }, { status: 400 });
  }
  const item = await prisma.cmsContent.update({
    where: { id: body.id },
    data: {
      ...(body.category !== undefined && { category: body.category }),
      ...(body.title !== undefined && { title: body.title }),
      ...(body.body !== undefined && { body: body.body }),
      ...(body.status !== undefined && { status: body.status }),
      updatedBy: session.email,
    },
  });
  revalidatePath("/");
  return NextResponse.json({ item });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "CMS item id is required" }, { status: 400 });
  }
  await prisma.cmsContent.delete({ where: { id } });
  revalidatePath("/");
  return NextResponse.json({ deleted: true });
}
