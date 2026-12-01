"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

export type ProjectItem = { slug: string; title: string; type: string; room: string | null; location: string; cover: string; excerpt: string; isDemo: boolean };
import { PROJECT_FILTERS, TYPE_LABEL } from "@/lib/project-meta";

// Pares 7+5 com alturas iguais (4/3 vs 20/21) para alinhar legendas na mesma linha.
const SPANS = ["md:col-span-7 aspect-[4/3]", "md:col-span-5 aspect-[20/21]", "md:col-span-5 aspect-[20/21]", "md:col-span-7 aspect-[4/3]", "md:col-span-6 aspect-[5/4]", "md:col-span-6 aspect-[5/4]"];

export function ProjectGallery({ projects, initial = "TODOS", dark }: { projects: ProjectItem[]; initial?: string; dark?: boolean }) {
  const [f, setF] = useState(initial);
  const list = useMemo(() => projects.filter((p) => f === "TODOS" || p.type === f || p.room === f), [projects, f]);
  return (
    <div>
      <div role="tablist" aria-label="Filtrar projetos" className="-mx-5 mb-12 flex gap-7 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {PROJECT_FILTERS.map((x) => (
          <button key={x.id} role="tab" aria-selected={f === x.id} onClick={() => setF(x.id)}
            className={`shrink-0 border-b py-2 text-[14px] transition-colors ${f === x.id ? (dark ? "border-white text-white" : "border-ink text-ink") : (dark ? "border-transparent text-white/55 hover:text-white" : "border-transparent text-stone hover:text-ink")}`}>
            {x.label}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className={dark ? "text-white/60" : "text-stone"}>Ainda não há projetos nesta categoria.</p>
      ) : (
        <motion.ul layout className="grid gap-x-6 gap-y-16 md:grid-cols-12">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <motion.li layout key={p.slug} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className={SPANS[i % SPANS.length].split(" ")[0]}>
                <Link href={`/projetos/${p.slug}`} className="group block">
                  <div className={`relative overflow-hidden bg-graphite ${SPANS[i % SPANS.length].split(" ")[1]}`}>
                    <Image src={p.cover} alt={p.title} fill sizes="(max-width:768px) 100vw, 58vw" className="object-cover transition-transform duration-[1.2s] ease-out-quint group-hover:scale-[1.04]" />
                    {p.isDemo && <span className="demo-badge absolute left-4 top-4 bg-white/90 text-ink">Demonstrativo</span>}
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <p className={`eyebrow ${dark ? "text-white/50" : "text-stone"}`}>{TYPE_LABEL[p.type]}{p.room ? ` · ${TYPE_LABEL[p.room]}` : ""} · {p.location}</p>
                      <h3 className="mt-2 font-display text-[1.45rem] font-medium tracking-tight">{p.title}</h3>
                    </div>
                    <ArrowUpRight className="mt-1 size-6 shrink-0 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.25} />
                  </div>
                </Link>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
