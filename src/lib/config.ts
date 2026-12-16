import { prisma } from "./prisma";

/** URL pública del sitio (SEO/sitemap/metadatos). Cambiar dominio = cambiar SITE_URL. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.SITE_URL ||
  "http://localhost:3000"
).replace(/\/$/, "");

export const SITE_NAME = "JuanCarlitos Online";

/** Lee configuración editable desde BD (panel admin); fallback a variables de entorno. */
export async function getSettings(): Promise<Record<string, string>> {
  try {
    const rows = await prisma.setting.findMany();
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  } catch {
    return {};
  }
}

export async function getWhatsAppNumber(): Promise<string> {
  const s = await getSettings();
  const raw =
    s.whatsapp_number ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    "5359705886";
  return raw.replace(/\D/g, "");
}

export async function getCurrency(): Promise<string> {
  const s = await getSettings();
  return s.currency || process.env.NEXT_PUBLIC_CURRENCY || "USD";
}

/** Número visible de stateless: el del cliente/buscador va por BD o env en runtime del servidor.
 *  En componentes cliente usa NEXT_PUBLIC_WHATSAPP_NUMBER directamente. */
export const whatsappNumberClient =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "5359705886";
