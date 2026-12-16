"use client";
import { useState, useEffect } from "react";
import { Upload, Trash2, Loader2 } from "lucide-react";

type Image = { id: string; url: string; uploading?: boolean };

type ImageUploaderProps = {
  images: Image[];
  setImages: (imgs: Image[]) => void;
  accept?: string;
};

export default function ImageUploader({ images, setImages, accept = "image/*" }: ImageUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [local, setLocal] = useState<Image[]>(images);

  useEffect(() => {
    setLocal(images);
  }, [images]);

  useEffect(() => {
    setImages(local.filter((i) => !i.uploading));
  }, [local]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      alert("Selecciona un archivo de imagen.");
      return;
    }
    setFile(f);
    const preview = URL.createObjectURL(f);
    const next: Image = { id: `local-${Date.now()}`, url: preview, uploading: true };
    setLocal((prev) => [...prev, next]);
    e.target.value = "";
    uploadFile(f, next.id, preview);
  };

  async function uploadFile(f: File, id: string, preview: string) {
    const reader = new FileReader();
    reader.readAsDataURL(f);
    reader.onloadend = async () => {
      const data = reader.result as string;
      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: data, folder: "juancarlitos/products" }),
        });
        const json = await res.json();
        if (!res.ok || json.error) throw new Error(json.error || "Error al subir");
        setLocal((prev) => prev.map((i) => (i.id === id ? { ...i, url: json.url, uploading: false } : i)));
      } catch (err) {
        setLocal((prev) => prev.filter((i) => i.id !== id));
        alert(err instanceof Error ? err.message : "No se pudo subir la imagen");
      } finally {
        setFile(null);
      }
    };
  }

  const removeImage = (id: string) => setLocal((prev) => prev.filter((i) => i.id !== id));

  return (
    <div className="space-y-3">
      <label className="text-sm font-bold">Imágenes del producto</label>
      <div className="flex flex-wrap gap-3">
        {local.map((img) => (
          <div key={img.id} className="relative group">
            <img src={img.url} alt="preview" className="w-24 h-24 rounded-xl object-cover" />
            {!img.uploading && (
              <button
                onClick={() => removeImage(img.id)}
                className="absolute -top-2 -right-2 rounded-full bg-red-600 p-1.5 text-white shadow"
                aria-label="Eliminar imagen"
              >
                <Trash2 size={16} />
              </button>
            )}
            {img.uploading && (
              <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40">
                <Loader2 size={18} className="text-white animate-spin" />
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input type="file" accept={accept} onChange={handleFile} className="sr-only" />
        <button
          type="button"
          onClick={() => document.querySelector('input[type="file"]')?.dispatchEvent(new Event("click"))}
          disabled={!!file}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <Upload size={17} /> {file ? "Subiendo…" : "Subir imagen"}
        </button>
        <p className="text-xs text-slate-400">Formatos: JPG, PNG, WEBP. Se suben a la nube automáticamente.</p>
      </div>
    </div>
  );
}
