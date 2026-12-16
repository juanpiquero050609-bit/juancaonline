import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminLayout from "@/components/admin/AdminLayout";
import ProductForm from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user || !["ADMIN", "EDITOR"].includes((session.user as any).role)) redirect("/auth/signin");

  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { images: { orderBy: { sortOrder: "asc" } }, variants: true },
  });
  if (!product) notFound();

  return (
    <AdminLayout>
      <div className="space-y-3">
        <Link href="/admin/products" className="text-sm font-medium text-brand hover:underline">← Volver a productos</Link>
        <h2 className="text-xl font-extrabold">Editar producto</h2>
        <p className="text-sm text-slate-500">{product.name}</p>
        <ProductForm initial={product} />
      </div>
    </AdminLayout>
  );
}
