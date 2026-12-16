import Link from "next/link";
import AdminLayout from "@/components/admin/AdminLayout";
import ProductForm from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <AdminLayout>
      <div className="space-y-3">
        <h2 className="text-xl font-extrabold">Nuevo producto</h2>
        <p className="text-sm text-slate-500">Crea un producto con imágenes, variantes, precio y stock.</p>
        <ProductForm initial={null} />
      </div>
    </AdminLayout>
  );
}
