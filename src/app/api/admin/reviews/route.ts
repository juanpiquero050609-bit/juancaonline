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
  return NextResponse.json(await prisma.review.findMany({ orderBy: { createdAt: "desc" }, include: { product: true } }));
}
export async function PATCH(req: Request) {
  if (!await requireAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  const { id, approved } = await req.json();
  return NextResponse.json(await prisma.review.update({ where: { id }, data: { approved } }));
}
export async function DELETE(req: Request) {
  if (!await requireAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  const { id } = await req.json();
  await prisma.review.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
