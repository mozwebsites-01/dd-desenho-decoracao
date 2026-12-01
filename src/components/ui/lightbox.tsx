"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

export function LightboxGallery({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState<number | null>(null);
  const go = useCallback((d: number) => setI((x) => (x === null ? x : (x + d + images.length) % images.length)), [images.length]);
  useEffect(() => {
    if (i === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setI(null); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [i, go]);
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {images.map((src, n) => (
          <button key={src} onClick={() => setI(n)} className={`group relative overflow-hidden bg-paper ${n % 3 === 0 ? "aspect-[16/10] md:col-span-2" : "aspect-[4/5]"}`} aria-label={`Abrir imagem ${n + 1} em ecrã inteiro`}>
            <Image src={src} alt={`${title} — imagem ${n + 1}`} fill sizes="(max-width:768px) 100vw, 60vw" className="object-cover transition-transform duration-1000 group-hover:scale-[1.03]" />
            <Expand className="absolute right-4 top-4 size-5 text-white opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        ))}
      </div>
      {i !== null && (
        <div role="dialog" aria-modal="true" aria-label="Galeria em ecrã inteiro" className="fixed inset-0 z-[80] flex items-center justify-center bg-black">
          <button onClick={() => setI(null)} autoFocus aria-label="Fechar" className="absolute right-4 top-4 z-10 grid size-12 place-items-center text-white"><X /></button>
          <button onClick={() => go(-1)} aria-label="Anterior" className="absolute left-2 z-10 grid size-12 place-items-center text-white"><ChevronLeft className="size-8" strokeWidth={1} /></button>
          <div className="relative h-[85vh] w-[90vw]"><Image src={images[i]} alt={`${title} — imagem ${i + 1}`} fill sizes="90vw" className="object-contain" /></div>
          <button onClick={() => go(1)} aria-label="Seguinte" className="absolute right-2 z-10 grid size-12 place-items-center text-white"><ChevronRight className="size-8" strokeWidth={1} /></button>
          <p className="absolute bottom-5 text-xs tracking-[0.2em] text-white/60">{i + 1} / {images.length}</p>
        </div>
      )}
    </>
  );
}
