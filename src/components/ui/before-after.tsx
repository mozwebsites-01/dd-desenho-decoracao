"use client";
import Image from "next/image";
import { useState } from "react";

export function BeforeAfter({ before, after }: { before: string; after: string }) {
  const [v, setV] = useState(50);
  return (
    <div className="relative aspect-[16/9] select-none overflow-hidden bg-paper">
      <Image src={after} alt="Depois" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }}><Image src={before} alt="Antes" fill sizes="100vw" className="object-cover" /></div>
      <div className="pointer-events-none absolute inset-y-0 w-px bg-white" style={{ left: `${v}%` }} />
      <span className="absolute left-4 top-4 bg-black/60 px-2 py-1 text-[10px] uppercase tracking-widest text-white">Antes</span>
      <span className="absolute right-4 top-4 bg-black/60 px-2 py-1 text-[10px] uppercase tracking-widest text-white">Depois</span>
      <label className="sr-only" htmlFor="ba">Comparar antes e depois</label>
      <input id="ba" type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
    </div>
  );
}
