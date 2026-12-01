"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

export function WhatsAppButton({ links }: { links: { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="w-64 border border-mist bg-white shadow-xl">
            <li className="border-b border-mist px-4 py-3 text-[13px] font-medium text-stone">Fale connosco</li>
            {links.map((l) => (
              <li key={l.label}><a href={l.href} target="_blank" rel="noopener noreferrer" className="block px-4 py-3 text-sm transition-colors hover:bg-paper">{l.label}</a></li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? "Fechar opções de WhatsApp" : "Contactar por WhatsApp"}
        className="grid size-14 place-items-center rounded-full bg-ink text-white shadow-lg ring-1 ring-white/20 transition-transform duration-300 hover:scale-105"
      >
        {open ? <X className="size-6" strokeWidth={1.5} /> : (
          <svg viewBox="0 0 24 24" className="size-6" fill="currentColor" aria-hidden><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.7 2.2 13.9 2.2 12 2.2 6.6 6.6 2.2 12 2.2S21.8 6.6 21.8 12 17.4 21.8 12 21.8zM12 0C5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6c1.8 1 3.8 1.5 5.8 1.5 6.6 0 12-5.4 12-12S18.6 0 12 0z"/></svg>
        )}
      </button>
    </div>
  );
}
