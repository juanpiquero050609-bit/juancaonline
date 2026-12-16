import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user || !["ADMIN", "EDITOR"].includes((session.user as any).role)) {
    return new NextResponse("No autorizado", { status: 403 });
  }

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: { include: { product: true, variant: true } } },
  });

  const esc = (v: any) => {
    const s = String(v ?? "");
    return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const lines = [
    ["Pedido", "Fecha", "Cliente", "Teléfono", "Dirección", "Estado", "Total", "Moneda", "Productos"].join(","),
    ...orders.map((o) =>
      [
        o.orderNumber,
        o.createdAt.toISOString(),
        o.customerName,
        o.customerPhone,
        o.deliveryAddress,
        o.status,
        o.totalCents / 100,
        o.currency,
        o.items.map((i) => `${i.quantity}x ${i.name}${i.variantLabel ? " (" + i.variantLabel + ")" : ""}`).join("; "),
      ].map(esc).join(",")
    ),
  ];

  const csv = lines.join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pedidos-juancarlitos-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
