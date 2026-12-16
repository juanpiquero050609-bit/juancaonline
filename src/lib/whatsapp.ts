import { formatPrice } from "./utils";

export type OrderItemLike = {
  name: string;
  variantLabel?: string | null;
  quantity: number;
  unitPriceCents: number;
};

/** Construye https://wa.me/<número>?text=... con el mensaje correctamente codificado. */
export function buildWhatsAppLink(phone: string, message: string): string {
  const clean = phone.replace(/\D/g, "");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function buildOrderMessage(args: {
  orderNumber: number;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  items: OrderItemLike[];
  totalCents: number;
  notes?: string | null;
  currency?: string;
}): string {
  const lines = args.items.map((i) => {
    const variant = i.variantLabel ? ` (${i.variantLabel})` : "";
    const qtyPart = i.quantity > 1 ? `${i.quantity} x ` : "1 x ";
    const unit =
      i.quantity > 1
        ? ` – ${formatPrice(i.unitPriceCents, args.currency)} c/u`
        : ` – ${formatPrice(i.unitPriceCents * i.quantity, args.currency)}`;
    return `- ${qtyPart}${i.name}${variant}${unit}`;
  });
  const msg = [
    "Hola, quiero hacer este pedido:",
    `Pedido #${args.orderNumber}`,
    `Cliente: ${args.customerName}`,
    `Teléfono: ${args.customerPhone}`,
    `Dirección: ${args.deliveryAddress}`,
    ...lines,
    `Total: ${formatPrice(args.totalCents, args.currency)}`,
    args.notes ? `Notas: ${args.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");
  return msg;
}

export function buildProductQuestionMessage(productName: string, productUrl: string): string {
  return `Hola, tengo una pregunta sobre este producto:\n${productName}\n${productUrl}`;
}

export function buildCustomerContactMessage(orderNumber: number, customerName: string): string {
  return `Hola ${customerName}, te escribo por tu pedido #${orderNumber} en JuanCarlitos Online para coordinar el pago y la entrega.`;
}
