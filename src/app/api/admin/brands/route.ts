import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
async function requireAdmin() {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user || !["ADMIN", "EDITOR"].includes(session.user.role)) return null;
  return session;
}
export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  return NextResponse.json(await prisma.brand.findMany({ orderBy: { name: "asc" } }));
}
export async function POST(req: Request) {
  if (!await requireAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  const body = await req.json();
  return NextResponse.json(await prisma.brand.create({ data: body }));
}
export async function DELETE(req: Request) {
  if (!await requireAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  const { id } = await req.json();
  await prisma.brand.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
