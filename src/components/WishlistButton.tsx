"use client";
import { useWishlist } from "@/context/WishlistContext";
import { Heart } from "lucide-react";

export default function WishlistButton({ productId, className = "text-slate-400 hover:text-red-500" }: { productId: string; className?: string }) {
  const { contains, toggle, count } = useWishlist();
  const active = contains(productId);
  return (
    <button
      onClick={() => toggle(productId)}
      aria-label={active ? "Eliminar de deseos" : "Añadir a deseos"}
      className={`rounded-full p-1.5 transition ${active ? "text-red-500 bg-red-50" : className}`}
    >
      <Heart size={18} fill={active ? "currentColor" : "none"} stroke={active ? "0" : "1.5"} strokeWidth={active ? 0 : 1.5} />
      <span className="absolute -right-1 -top-1 flex h-3 w-3 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white opacity-0 transition opacity-100">
        {count > 0 ? "+" : ""}
      </span>
    </button>
  );
}
