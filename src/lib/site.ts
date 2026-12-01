import { db } from "./db";

export const SITE = {
  name: "D&D — Desenho & Decoração",
  shortName: "D&D",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "Design de interiores, decoração e mobiliário na Matola e em Maputo. Ambientes elegantes, funcionais e pensados ao detalhe.",
  location: "Matola, Maputo, Moçambique",
};

export type SiteSettings = {
  phone: string; whatsapp: string; email: string; hours: string;
  instagram: string; facebook: string; linkedin: string; pinterest: string;
  pickupEnabled: string; bankDetails: string;
  heroTitle: string; heroSubtitle: string; heroImage: string;
  paymentsMpesa: string; paymentsEmola: string; paymentsBank: string; paymentsCod: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  hours: "Segunda a sexta, 08:00 – 17:00 · Sábado, 09:00 – 13:00 (a confirmar)",
  instagram: "", facebook: "", linkedin: "", pinterest: "",
  pickupEnabled: "false",
  bankDetails: "",
  heroTitle: "Transformamos espaços. Criamos experiências.",
  heroSubtitle: "Design, conforto e personalidade em cada detalhe. Criamos ambientes que refletem a sua essência.",
  heroImage: "/images/hero/hero-1.webp",
  paymentsMpesa: "true", paymentsEmola: "true", paymentsBank: "true", paymentsCod: "true",
};

export async function getSettings(): Promise<SiteSettings> {
  try {
    const rows = await db.setting.findMany();
    const out = { ...DEFAULT_SETTINGS } as Record<string, string>;
    for (const r of rows) if (r.value !== "" || !(r.key in out) || !out[r.key]) out[r.key] = r.value;
    return out as SiteSettings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Número em formato internacional sem "+" (ex.: 25884xxxxxxx). Vazio se não configurado. */
export function waNumber(raw: string) {
  const d = raw.replace(/\D/g, "");
  if (!d) return "";
  return d.startsWith("258") ? d : `258${d}`;
}
export function waLink(raw: string, message: string) {
  const n = waNumber(raw);
  const text = encodeURIComponent(message);
  return n ? `https://wa.me/${n}?text=${text}` : `https://wa.me/?text=${text}`;
}
export const WA_MESSAGES = {
  general: "Olá D&D! Gostaria de obter mais informações sobre os vossos serviços.",
  quote: "Olá D&D! Gostaria de solicitar um orçamento para um projeto de design de interiores.",
  product: (name: string, url: string) => `Olá D&D! Tenho interesse no produto "${name}" (${url}). Podem dar-me mais informações?`,
  availability: (name: string) => `Olá D&D! Gostaria de confirmar a disponibilidade do produto "${name}".`,
  order: (n: string) => `Olá D&D! Gostaria de confirmar a minha encomenda ${n}.`,
};
