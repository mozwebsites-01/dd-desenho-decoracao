"use client";
import Image from "next/image";
import { useState } from "react";

export function ProductGallery({ images }: { images: { url: string; alt: string }[] }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const img = images[i];
  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      <ul className="flex gap-3 md:flex-col" aria-label="Miniaturas">
        {images.map((m, n) => (
          <li key={m.url + n}>
            <button onClick={() => setI(n)} aria-label={`Ver imagem ${n + 1}`} aria-current={n === i} className={`relative block h-24 w-20 overflow-hidden bg-paper ring-1 ${n === i ? "ring-ink" : "ring-transparent"}`}>
              <Image src={m.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
      <div
        className="relative aspect-[5/6] flex-1 cursor-zoom-in overflow-hidden bg-paper"
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
        onMouseLeave={() => setZoom(null)}
      >
        <Image src={img.url} alt={img.alt} fill priority sizes="(max-width:1024px) 100vw, 55vw"
          className="object-cover transition-transform duration-300"
          style={zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
      </div>
    </div>
  );
}
