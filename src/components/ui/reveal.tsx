"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

/** Ativa quando entra no ecrã; nunca deixa conteúdo escondido se o observador falhar. */
function useShown() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.05 });
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => { const r = el.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) setFallback(true); };
    const t = setTimeout(check, 900);
    window.addEventListener("scroll", check, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener("scroll", check); };
  }, []);
  return [ref, inView || fallback] as const;
}

const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({ children, delay = 0, className, y = 28 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  const reduce = useReducedMotion();
  const [ref, shown] = useShown();
  return (
    <motion.div ref={ref} className={className} initial={reduce ? false : { opacity: 0, y }} animate={shown || reduce ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.9, delay, ease }}>
      {children}
    </motion.div>
  );
}

export function ImageReveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const [ref, shown] = useShown();
  return (
    <div ref={ref} className={className}>
      {children}
      {!reduce && (
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 origin-top bg-paper" initial={{ scaleY: 1 }} animate={shown ? { scaleY: 0 } : undefined} transition={{ duration: 1.1, ease }} />
      )}
    </div>
  );
}
