import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  await prisma.wishlistItem.deleteMany({ where: { userId: session.user.id, productId: params.id } });
  return NextResponse.json({ ok: true });
}
