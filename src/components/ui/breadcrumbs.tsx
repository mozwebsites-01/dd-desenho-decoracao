import Link from "next/link";
import { SITE } from "@/lib/site";

export function Breadcrumbs({ items, light }: { items: { label: string; href?: string }[]; light?: boolean }) {
  const all = [{ label: "Início", href: "/" }, ...items];
  const ld = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: all.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, item: it.href ? `${SITE.url}${it.href}` : undefined })),
  };
  return (
    <nav aria-label="Breadcrumb" className={`text-[12px] tracking-wide ${light ? "text-white/60" : "text-stone"}`}>
      <ol className="flex flex-wrap items-center gap-2">
        {all.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {it.href && i < all.length - 1 ? <Link href={it.href} className="link-u">{it.label}</Link> : <span aria-current="page" className={light ? "text-white" : "text-ink"}>{it.label}</span>}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </nav>
  );
}
