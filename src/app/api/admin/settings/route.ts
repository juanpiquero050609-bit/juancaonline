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
  return NextResponse.json(await prisma.setting.findMany());
}
export async function POST(req: Request) {
  if (!await requireAdmin()) return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  const { key, value } = await req.json();
  return NextResponse.json(await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } }));
}
