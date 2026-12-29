import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const blocks = await prisma.homepageBlock.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ blocks });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  if (!body.title?.trim() || !body.sectionKey?.trim()) {
    return NextResponse.json({ error: "Title and sectionKey are required" }, { status: 400 });
  }
  const block = await prisma.homepageBlock.create({
    data: {
      sectionKey: body.sectionKey,
      title: body.title.trim(),
      subtitle: body.subtitle?.trim() || null,
      eyebrow: body.eyebrow?.trim() || null,
      ctaLabel: body.ctaLabel?.trim() || null,
      ctaHref: body.ctaHref?.trim() || null,
      image: body.image?.trim() || null,
      sortOrder: Number(body.sortOrder) || 0,
      isVisible: body.isVisible !== false,
      status: body.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
      updatedBy: session.email,
    },
  });
  revalidatePath("/");
  return NextResponse.json({ block }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const body = await req.json();
  if (!body.id) {
    return NextResponse.json({ error: "Block id is required" }, { status: 400 });
  }
  const block = await prisma.homepageBlock.update({
    where: { id: body.id },
    data: {
      ...(body.sectionKey !== undefined && { sectionKey: body.sectionKey }),
      ...(body.title !== undefined && { title: body.title }),
      ...(body.subtitle !== undefined && { subtitle: body.subtitle }),
      ...(body.eyebrow !== undefined && { eyebrow: body.eyebrow }),
      ...(body.ctaLabel !== undefined && { ctaLabel: body.ctaLabel }),
      ...(body.ctaHref !== undefined && { ctaHref: body.ctaHref }),
      ...(body.image !== undefined && { image: body.image }),
      ...(body.sortOrder !== undefined && { sortOrder: Number(body.sortOrder) }),
      ...(body.isVisible !== undefined && { isVisible: Boolean(body.isVisible) }),
      ...(body.status !== undefined && { status: body.status }),
      updatedBy: session.email,
    },
  });
  revalidatePath("/");
  return NextResponse.json({ block });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Block id is required" }, { status: 400 });
  }
  await prisma.homepageBlock.delete({ where: { id } });
  revalidatePath("/");
  return NextResponse.json({ deleted: true });
}
