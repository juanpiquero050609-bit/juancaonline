import { prisma } from "./prisma";

export const productInclude = {
  category: true,
  brand: true,
  images: { orderBy: { sortOrder: "asc" as const } },
  variants: true,
} as const;

export type ProductWithRelations = Awaited<ReturnType<typeof getProductBySlug>>;

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      ...productInclude,
      reviews: {
        where: { approved: true },
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      },
    },
  });
}

export async function getHomeData() {
  const [banners, categories, deals, bestSellers, recommended] = await Promise.all([
    prisma.banner.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.category.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    }),
    prisma.product.findMany({
      where: { active: true, dealOfDay: true },
      include: productInclude,
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { active: true, bestSeller: true },
      include: productInclude,
      take: 8,
      orderBy: { soldCount: "desc" },
    }),
    prisma.product.findMany({
      where: { active: true, featured: true },
      include: productInclude,
      take: 8,
      orderBy: { rating: "desc" },
    }),
  ]);
  return { banners, categories, deals, bestSellers, recommended };
}

export async function getCatalogFilters() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
  ]);
  return { categories, brands };
}

export type CatalogParams = {
  q?: string;
  category?: string;
  brand?: string;
  maxPriceCents?: number;
  inStock?: boolean;
  sort?: string;
  page?: number;
};

export async function getCatalogList(params: CatalogParams) {
  const page = Math.max(1, params.page ?? 1);
  const perPage = 12;
  const where: Record<string, unknown> = { active: true };
  if (params.q)
    where.OR = [
      { name: { contains: params.q } },
      { shortDesc: { contains: params.q } },
      { description: { contains: params.q } },
    ];
  if (params.category) where.category = { slug: params.category };
  if (params.brand) where.brand = { slug: params.brand };
  if (params.maxPriceCents) where.priceCents = { lte: params.maxPriceCents };
  if (params.inStock) where.stock = { gt: 0 };

  const orderBy: Record<string, string> =
    params.sort === "price-asc"
      ? { priceCents: "asc" }
      : params.sort === "price-desc"
        ? { priceCents: "desc" }
        : params.sort === "new"
          ? { createdAt: "desc" }
          : params.sort === "rating"
            ? { rating: "desc" }
            : { soldCount: "desc" }; // relevancia por defecto

  const [total, products] = await Promise.all([
    prisma.product.count({ where: where as never }),
    prisma.product.findMany({
      where: where as never,
      include: productInclude,
      orderBy: orderBy as never,
      skip: (page - 1) * perPage,
      take: perPage,
    }),
  ]);
  return { products, total, page, totalPages: Math.max(1, Math.ceil(total / perPage)) };
}
