import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCurrency, getSettings, getWhatsAppNumber } from "@/lib/config";
import { buildOrderMessage, buildWhatsAppLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = (await getServerSession(authOptions as any)) as { user: { id: string; role: string; email: string } } | null;
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const orders = await prisma.order.findMany({
    where: {
      userId: session.user.id,
      ...(status ? { status } : {}),
    },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

/**
 * Crea un pedido (invitado o cliente) y devuelve el enlace wa.me listo para abrir.
 * SEGURIDAD: los precios y totales se RECALCULAN en servidor desde la BD;
 * nunca se confía en los precios enviados por el navegador.
 *
 * STOCK: se descuenta al crear el pedido (reserva) para evitar sobreventa
 * mientras se coordina el pago por WhatsApp. Si el admin cancela el pedido,
 * el stock se devuelve (lógica en Fase 2 · /admin).
 */
const itemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().nullable().optional(),
  quantity: z.number().int().min(1).max(999),
});

const bodySchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(6).max(30),
  deliveryAddress: z.string().trim().min(5).max(300),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  items: z.array(itemSchema).min(1).max(100),
});

export async function POST(req: Request) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos. Revisa el formulario." }, { status: 400 });
  }
  const { items, ...customer } = parsed.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1) Cargar productos/variantes reales y validar stock
      const lines: { productId: string; variantId: string | null; name: string; variantLabel: string | null; unitPriceCents: number; quantity: number }[] = [];
      let subtotalCents = 0;

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: { variants: true },
        });
        if (!product || !product.active) throw new Error(`Producto no disponible: ${item.productId}`);

        let unitPrice = product.priceCents;
        let variantLabel: string | null = null;
        let available = product.stock;

        if (item.variantId) {
          const variant = product.variants.find((v) => v.id === item.variantId);
          if (!variant) throw new Error("La variante seleccionada no existe.");
          variantLabel = variant.label;
          unitPrice = variant.priceCents ?? product.priceCents;
          available = variant.stock;
        }
        if (available < item.quantity) throw new Error(`Stock insuficiente para "${product.name}".`);

        // 2) Descontar stock (reserva al crear el pedido)
        if (item.variantId) {
          await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { decrement: item.quantity } } });
        } else {
          await tx.product.update({ where: { id: product.id }, data: { stock: { decrement: item.quantity } } });
        }
        await tx.product.update({ where: { id: product.id }, data: { soldCount: { increment: item.quantity } } });

        lines.push({
          productId: product.id, variantId: item.variantId ?? null, name: product.name,
          variantLabel, unitPriceCents: unitPrice, quantity: item.quantity,
        });
        subtotalCents += unitPrice * item.quantity;
      }

      // 3) Número de pedido visible único (1024, 1025, …)
      const last = await tx.order.aggregate({ _max: { orderNumber: true } });
      const orderNumber = Math.max(last._max.orderNumber ?? 1023, 1023) + 1;

      const settings = await tx.setting.findMany();
      const shippingRaw = parseInt(settings.find((s) => s.key === "shipping_cents")?.value ?? "0", 10);
      const shippingCents = Number.isFinite(shippingRaw) ? shippingRaw : 0;
      const currency = settings.find((s) => s.key === "currency")?.value || (await getCurrency());

      const order = await tx.order.create({
        data: {
          orderNumber,
          customerName: customer.customerName,
          customerPhone: customer.customerPhone,
          deliveryAddress: customer.deliveryAddress,
          notes: customer.notes || null,
          status: "PENDIENTE_PAGO",
          subtotalCents,
          shippingCents,
          totalCents: subtotalCents + shippingCents,
          currency,
          items: { create: lines },
        },
        include: { items: true },
      });
      return { order, currency };
    });

    const { order, currency } = result;
    const message = buildOrderMessage({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      deliveryAddress: order.deliveryAddress,
      items: order.items,
      totalCents: order.totalCents,
      notes: order.notes,
      currency,
    });
    const whatsapp = await getWhatsAppNumber();
    const whatsappUrl = buildWhatsAppLink(whatsapp, message);

    return NextResponse.json({ orderNumber: order.orderNumber, whatsappUrl, message });
  } catch (err) {
    const message = err instanceof Error ? err.message : "No pudimos registrar el pedido.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
