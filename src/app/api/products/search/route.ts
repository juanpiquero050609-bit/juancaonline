import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productInclude } from "@/lib/products";

/** Autocompletado del buscador (?q=) y rehidratación de "Vistos recientemente" (?slugs=a,b). */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim();
  const slugsParam = url.searchParams.get("slugs");

  if (slugsParam) {
    const slugs = slugsParam.split(",").filter(Boolean).slice(0, 8);
    const products = await prisma.product.findMany({
      where: { slug: { in: slugs }, active: true },
      include: productInclude,
    });
    return NextResponse.json(products);
  }

  if (!q || q.length < 2) return NextResponse.json([]);
  const products = await prisma.product.findMany({
    where: {
      active: true,
      OR: [{ name: { contains: q } }, { shortDesc: { contains: q } }],
    },
    include: productInclude,
    take: 6,
    orderBy: { soldCount: "desc" },
  });
  return NextResponse.json(
    products.map((p) => ({
      id: p.id, name: p.name, slug: p.slug, priceCents: p.priceCents,
      image: p.images[0]?.url ?? null,
    }))
  );
}
