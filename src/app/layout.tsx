import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import AuthBar from "@/components/AuthBar";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { SITE_URL, SITE_NAME } from "@/lib/config";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Tienda online`, template: `%s | ${SITE_NAME}` },
  description: "Compra electrónica, hogar, moda y más. Pide por WhatsApp, paga como prefieras y recibe en tu puerta.",
  keywords: ["tienda online", "comprar por WhatsApp", "electrónica", "ofertas"],
  openGraph: {
    title: `${SITE_NAME} — Tienda online`,
    description: "Catálogo completo con pedidos por WhatsApp. Sin registros obligatorios.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "es_ES",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <CartProvider>
          <WishlistProvider>
            <Header />
            <AuthBar />
            <main className="mx-auto w-full max-w-7xl px-4">{children}</main>
            <Footer />
            <WhatsAppFloat />
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
