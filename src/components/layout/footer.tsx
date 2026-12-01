import Image from "next/image";
import Link from "next/link";
import { Newsletter } from "../forms/newsletter";
import type { SiteSettings } from "@/lib/site";

export function Footer({ settings, categories }: { settings: SiteSettings; categories: { name: string; slug: string }[] }) {
  const socials = [["Instagram", settings.instagram], ["Facebook", settings.facebook], ["LinkedIn", settings.linkedin], ["Pinterest", settings.pinterest]].filter(([, u]) => u);
  return (
    <footer className="bg-ink text-white">
      <div className="container-x grid gap-14 py-20 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Image src="/images/branding/logo-white.svg" alt="D&D — Desenho & Decoração" width={860} height={414} className="h-14 w-auto" unoptimized />
          <p className="mt-8 max-w-sm text-[15px] leading-relaxed text-white/60">
            Estúdio de design de interiores, decoração e mobiliário na Matola. Há mais de dez anos a criar espaços com carácter em Moçambique.
          </p>
          <div className="mt-10 max-w-sm">
            <p className="eyebrow mb-3 text-white/50">Newsletter</p>
            <Newsletter />
          </div>
        </div>
        <FooterCol title="Navegação" links={[["Sobre Nós", "/sobre"], ["Serviços", "/servicos"], ["Projetos", "/projetos"], ["Inspirações", "/blog"], ["Pedir orçamento", "/orcamento"], ["Contactos", "/contactos"]]} />
        <FooterCol title="Loja" links={[["Toda a loja", "/loja"], ...categories.map((c) => [c.name, `/loja?categoria=${c.slug}`] as [string, string])]} />
        <div className="lg:col-span-3">
          <p className="eyebrow mb-6 text-white/50">Contactos</p>
          <address className="space-y-3 text-[15px] not-italic text-white/75">
            <p>Matola, Maputo<br />Moçambique</p>
            {settings.phone ? <p><a className="link-u" href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a></p> : <p className="text-white/40">Telefone a configurar</p>}
            {settings.email ? <p><a className="link-u" href={`mailto:${settings.email}`}>{settings.email}</a></p> : <p className="text-white/40">E-mail a configurar</p>}
            <p className="text-white/50">{settings.hours}</p>
          </address>
          {socials.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-5 text-[12px]">
              {socials.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener noreferrer" className="link-u">{n}</a></li>)}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-4 py-6 text-[12px] text-white/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} D&D — Desenho & Decoração. Todos os direitos reservados.</p>
          <ul className="flex flex-wrap gap-6">
            <li><Link href="/legal/privacidade" className="link-u">Política de privacidade</Link></li>
            <li><Link href="/legal/termos" className="link-u">Termos e condições</Link></li>
            <li><Link href="/legal/entregas-e-devolucoes" className="link-u">Entregas e devoluções</Link></li>
            <li><Link href="/creditos" className="link-u">Créditos de imagens</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="lg:col-span-2">
      <p className="eyebrow mb-6 text-white/50">{title}</p>
      <ul className="space-y-3 text-[15px] text-white/75">
        {links.map(([l, h]) => <li key={h}><Link href={h} className="link-u">{l}</Link></li>)}
      </ul>
    </div>
  );
}
