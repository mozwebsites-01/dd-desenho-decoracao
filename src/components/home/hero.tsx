"use client";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

export function Hero({ title, subtitle, image }: { title: string; subtitle: string; image: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 120]);
  const [first, ...rest] = title.split(/(?<=\.)\s+/);
  return (
    <section className="relative flex h-[100svh] min-h-[620px] flex-col justify-end overflow-hidden bg-ink text-white">
      <motion.div style={{ y }} className="absolute inset-0 -bottom-32">
        <Image src={image} alt="Interior contemporâneo com mobiliário de linhas sóbrias" fill priority sizes="100vw" className="object-cover" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/80" />

      <div className="container-x relative">
        <h1 className="max-w-[15ch] font-display text-[clamp(2.6rem,7.6vw,7.25rem)] font-medium leading-[0.98] tracking-[-0.045em]">
          <span className="block overflow-hidden pb-[0.08em]"><span className="rise block" style={{ animationDelay: "0.1s" }}>{first}</span></span>
          {rest.length > 0 && (
            <span className="block overflow-hidden pb-[0.1em]">
              <span className="rise block font-serif font-normal italic tracking-[-0.02em] text-white/85" style={{ animationDelay: "0.25s" }}>{rest.join(" ")}</span>
            </span>
          )}
        </h1>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 1 }}
        className="container-x relative mt-14 mb-8 md:mb-10"
      >
        <div className="grid gap-8 border-t border-white/25 pt-7 md:grid-cols-12 md:items-start">
          <p className="text-[13px] text-white/60 md:col-span-3"><span className="block">Design de interiores</span><span className="block">Matola, Moçambique</span></p>
          <p className="max-w-[30rem] text-[17px] leading-[1.6] text-white/85 md:col-span-5">{subtitle}</p>
          <div className="flex flex-col gap-3 sm:flex-row md:col-span-4 md:justify-end">
            <Link href="/projetos" className="btn-light">Explorar projetos</Link>
            <Link href="/orcamento" className="btn-ghost-light">Solicitar orçamento</Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
