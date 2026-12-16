import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user || !["ADMIN", "EDITOR"].includes((session.user as any).role)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { id, status } = await req.json();
  if (!id || !status) return NextResponse.json({ error: "Faltan datos" }, { status: 400 });

  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: { include: { product: { include: { variants: true } } } } },
  });
  if (!order) return NextResponse.json({ error: "Pedido no encontrado" }, { status: 404 });

  const oldStatus = order.status;
  if (oldStatus === status) {
    return NextResponse.json({ order });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Devolver stock si se cancela y antes no lo estaba
      if (status === "CANCELADO" && oldStatus !== "CANCELADO") {
        for (const item of order.items) {
          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
          } else {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
      }
      // Re-reservar stock si se sale de Cancelado y hay disponibilidad
      if (oldStatus === "CANCELADO" && status !== "CANCELADO") {
        for (const item of order.items) {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
            include: { variants: true },
          });
          if (!product) continue;
          let available: number;
          if (item.variantId) {
            const v = product.variants.find((x) => x.id === item.variantId);
            if (!v) continue;
            available = v.stock;
          } else {
            available = product.stock;
          }
          if (available < item.quantity) {
            throw new Error(`Stock insuficiente para restaurar "${product.name}".`);
          }
          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { decrement: item.quantity } },
            });
          } else {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { decrement: item.quantity } },
            });
          }
        }
      }

      return tx.order.update({
        where: { id },
        data: { status },
        include: { items: true },
      });
    });

    return NextResponse.json({ order: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "No se pudo actualizar el estado";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
