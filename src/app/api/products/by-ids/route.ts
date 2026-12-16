import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productInclude } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const ids = searchParams.get("ids")?.split(",").filter(Boolean) ?? [];
  if (!ids.length) return NextResponse.json([]);
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, active: true },
    include: productInclude,
  });
  return NextResponse.json(products);
}
