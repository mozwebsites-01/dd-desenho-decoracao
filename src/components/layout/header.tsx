"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User, X, ChevronDown, ArrowRight } from "lucide-react";
import { useStore } from "../store-provider";

export type NavCategory = { name: string; slug: string; image: string | null; children: { name: string; slug: string }[] };

const NAV = [
  { href: "/", label: "Início" },
  { href: "/sobre", label: "Sobre Nós" },
  { href: "/servicos", label: "Serviços" },
  { href: "/projetos", label: "Projetos" },
  { href: "/loja", label: "Loja", mega: true },
  { href: "/blog", label: "Blog" },
  { href: "/contactos", label: "Contactos" },
];
const SOLID = ["/loja", "/carrinho", "/checkout", "/conta", "/favoritos", "/pesquisa", "/encomenda"];

export function Header({ categories, user }: { categories: NavCategory[]; user: { name?: string | null; role?: string } | null }) {
  const path = usePathname();
  const router = useRouter();
  const { count, setCartOpen, favorites, ready } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [mobileShop, setMobileShop] = useState(false);
  const closeT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const forceSolid = SOLID.some((s) => path.startsWith(s));

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setMobile(false); setMega(false); setSearch(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setMobile(false); setMega(false); setSearch(false); } };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [mobile]);

  const solid = forceSolid || scrolled || mega || search;
  const tone = solid ? "text-ink" : "text-white";
  const isActive = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-white focus:px-4 focus:py-2">Saltar para o conteúdo</a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,height] duration-500 ease-out-quint ${solid ? "border-b border-mist bg-white/95 backdrop-blur" : "border-b border-white/10 bg-transparent"}`}
        onMouseLeave={() => { closeT.current = setTimeout(() => setMega(false), 150); }}
      >
        <div className={`container-x flex items-center justify-between transition-[height] duration-500 ${scrolled ? "h-16" : "h-20"}`}>
          <Link href="/" aria-label="D&D — Página inicial" className="shrink-0">
            <Image src={`/images/branding/logo-${solid ? "black" : "white"}.svg`} alt="D&D — Desenho & Decoração" width={860} height={414} className="h-9 w-auto lg:h-10" priority unoptimized />
          </Link>

          <nav aria-label="Principal" className="hidden xl:block">
            <ul className={`flex items-center gap-7 ${tone}`}>
              {NAV.filter((n) => n.href !== "/").map((n) => (
                <li key={n.href} onMouseEnter={() => { clearTimeout(closeT.current); setMega(Boolean(n.mega)); }}>
                  <Link
                    href={n.href}
                    aria-current={isActive(n.href) ? "page" : undefined}
                    aria-expanded={n.mega ? mega : undefined}
                    onFocus={() => setMega(Boolean(n.mega))}
                    className={`link-u flex items-center gap-1 whitespace-nowrap py-2 text-[14px] ${isActive(n.href) ? "after:scale-x-100" : ""}`}
                  >
                    {n.label}{n.mega && <ChevronDown className="size-3.5" aria-hidden />}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className={`flex items-center gap-1 sm:gap-2 ${tone}`}>
            <IconBtn label="Pesquisar" onClick={() => setSearch((v) => !v)}><Search className="size-[19px]" strokeWidth={1.5} /></IconBtn>
            <IconLink href="/favoritos" label="Favoritos" badge={ready ? favorites.length : 0} solid={solid}><Heart className="size-[19px]" strokeWidth={1.5} /></IconLink>
            <IconLink href={user ? (user.role === "ADMIN" || user.role === "EDITOR" ? "/admin" : "/conta") : "/conta/entrar"} label={user ? "A minha conta" : "Entrar"} className="hidden sm:inline-flex" solid={solid}><User className="size-[19px]" strokeWidth={1.5} /></IconLink>
            <IconBtn label={`Carrinho, ${count} artigos`} onClick={() => setCartOpen(true)} badge={ready ? count : 0} solid={solid}><ShoppingBag className="size-[19px]" strokeWidth={1.5} /></IconBtn>
            <IconBtn label="Abrir menu" className="xl:hidden" onClick={() => setMobile(true)}><Menu className="size-6" strokeWidth={1.5} /></IconBtn>
          </div>
        </div>

        <AnimatePresence>
          {mega && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}
              className="absolute inset-x-0 top-full hidden border-t border-mist bg-white xl:block"
              onMouseEnter={() => clearTimeout(closeT.current)}
            >
              <div className="container-x grid grid-cols-12 gap-10 py-10">
                <div className="col-span-8 grid grid-cols-3 gap-x-10 gap-y-8">
                  {categories.map((c) => (
                    <div key={c.slug}>
                      <Link href={`/loja?categoria=${c.slug}`} className="link-u font-display text-sm font-medium tracking-tight">{c.name}</Link>
                      <ul className="mt-3 space-y-1.5">
                        {c.children.slice(0, 6).map((s) => (
                          <li key={s.slug}><Link href={`/loja?categoria=${s.slug}`} className="text-[13px] text-stone transition-colors hover:text-ink">{s.name}</Link></li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="col-span-4 grid grid-cols-2 gap-4">
                  {categories.slice(0, 2).map((c) => (
                    <Link key={c.slug} href={`/loja?categoria=${c.slug}`} className="group block">
                      <div className="relative aspect-[4/5] overflow-hidden bg-paper">
                        {c.image && <Image src={c.image} alt={c.name} fill sizes="220px" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                      </div>
                      <p className="mt-3 flex items-center justify-between text-[13px] font-medium">{c.name}<ArrowRight className="size-4" /></p>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {search && (
            <motion.form
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              role="search"
              className="absolute inset-x-0 top-full border-t border-mist bg-white"
              onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get("q"); router.push(`/pesquisa?q=${encodeURIComponent(String(q ?? ""))}`); }}
            >
              <div className="container-x flex items-center gap-4 py-6">
                <Search className="size-5 text-stone" aria-hidden />
                <label htmlFor="site-search" className="sr-only">Pesquisar no site</label>
                <input id="site-search" name="q" autoFocus placeholder="Pesquisar produtos, projetos, artigos…" className="w-full bg-transparent font-display text-xl outline-none placeholder:text-stone/60 sm:text-2xl" />
                <button type="submit" className="btn-dark hidden sm:inline-flex">Pesquisar</button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-[60] xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/50" onClick={() => setMobile(false)} />
            <motion.aside
              role="dialog" aria-modal="true" aria-label="Menu"
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ink text-white"
            >
              <div className="flex h-20 items-center justify-between px-6">
                <Image src="/images/branding/logo-white.svg" alt="D&D" width={860} height={414} className="h-9 w-auto" unoptimized />
                <button onClick={() => setMobile(false)} aria-label="Fechar menu" className="grid size-11 place-items-center"><X className="size-6" strokeWidth={1.5} /></button>
              </div>
              <nav aria-label="Menu móvel" className="flex-1 overflow-y-auto px-6 py-6">
                <ul className="space-y-1">
                  {NAV.map((n, i) => (
                    <motion.li key={n.href} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.04 }}>
                      {n.mega ? (
                        <>
                          <button onClick={() => setMobileShop((v) => !v)} aria-expanded={mobileShop} className="flex w-full items-center justify-between py-3 font-display text-[2rem] font-medium tracking-tight">
                            {n.label}<ChevronDown className={`size-5 transition-transform ${mobileShop ? "rotate-180" : ""}`} />
                          </button>
                          {mobileShop && (
                            <ul className="mb-3 space-y-2 border-l border-white/20 pl-4">
                              <li><Link href="/loja" className="text-white/80">Ver toda a loja</Link></li>
                              {categories.map((c) => <li key={c.slug}><Link href={`/loja?categoria=${c.slug}`} className="text-white/70">{c.name}</Link></li>)}
                            </ul>
                          )}
                        </>
                      ) : (
                        <Link href={n.href} className="block py-3 font-display text-[2rem] font-medium tracking-tight">{n.label}</Link>
                      )}
                    </motion.li>
                  ))}
                </ul>
              </nav>
              <div className="grid grid-cols-2 gap-3 border-t border-white/10 p-6">
                <Link href={user ? "/conta" : "/conta/entrar"} className="btn-ghost-light">{user ? "Conta" : "Entrar"}</Link>
                <Link href="/orcamento" className="btn-light">Orçamento</Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Badge({ n, solid }: { n: number; solid?: boolean }) {
  if (!n) return null;
  return <span className={`absolute right-1 top-1 grid min-w-[17px] place-items-center rounded-full px-1 text-[10px] font-semibold leading-[17px] ${solid ? "bg-ink text-white" : "bg-white text-ink"}`}>{n}</span>;
}
function IconBtn({ children, label, onClick, className = "", badge = 0, solid }: { children: React.ReactNode; label: string; onClick: () => void; className?: string; badge?: number; solid?: boolean }) {
  return <button type="button" aria-label={label} onClick={onClick} className={`relative grid size-11 place-items-center transition-opacity hover:opacity-60 ${className}`}>{children}<Badge n={badge} solid={solid} /></button>;
}
function IconLink({ children, label, href, className = "", badge = 0, solid }: { children: React.ReactNode; label: string; href: string; className?: string; badge?: number; solid?: boolean }) {
  return <Link aria-label={label} href={href} className={`relative grid size-11 place-items-center transition-opacity hover:opacity-60 ${className}`}>{children}<Badge n={badge} solid={solid} /></Link>;
}
