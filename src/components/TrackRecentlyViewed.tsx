"use client";
import { useEffect } from "react";

/** Registra el producto visitado en localStorage para la sección "Vistos recientemente". */
export default function TrackRecentlyViewed({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      const prev: string[] = JSON.parse(localStorage.getItem("juancarlitos-recent") ?? "[]");
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 8);
      localStorage.setItem("juancarlitos-recent", JSON.stringify(next));
    } catch {}
  }, [slug]);
  return null;
}
