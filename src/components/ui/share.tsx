"use client";
import { useState } from "react";

export function Share({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url), t = encodeURIComponent(title);
  const links = [["WhatsApp", `https://wa.me/?text=${t}%20${u}`], ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${u}`], ["LinkedIn", `https://www.linkedin.com/sharing/share-offsite/?url=${u}`]];
  return (
    <div className="flex flex-wrap items-center gap-5 text-[13px] font-medium">
      <span className="text-stone">Partilhar</span>
      {links.map(([n, h]) => <a key={n} href={h} target="_blank" rel="noopener noreferrer" className="link-u">{n}</a>)}
      <button className="link-u" onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>{copied ? "Copiado" : "Copiar link"}</button>
    </div>
  );
}
