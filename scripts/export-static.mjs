// Gera uma versão estática (GitHub Pages) a partir do build STATIC_DEMO a correr em BASE_URL.
// Uso: STATIC_DEMO=1 NEXT_PUBLIC_STATIC_DEMO=1 next build && next start -p 3100 (com as mesmas variáveis), depois:
//      node scripts/export-static.mjs
import { mkdirSync, writeFileSync, cpSync, rmSync } from "node:fs";
import path from "node:path";

const BASE = process.env.STATIC_BASE_PATH ?? "/dd-desenho-decoracao";
const ORIGIN = process.env.BASE_URL ?? "http://localhost:3100";
const OUT = "static-out";
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const sm = await (await fetch(`${ORIGIN}${BASE}/sitemap.xml`)).text();
const fromSitemap = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((p) => !p.includes("?"));
const extra = ["/creditos", "/carrinho", "/checkout", "/favoritos", "/pesquisa", "/conta/entrar", "/conta/registar", "/conta/recuperar"];
const routes = [...new Set([...fromSitemap.map((p) => p.replace(/^\/dd-desenho-decoracao/, "") || "/"), ...extra])];

const fix = (html) => html
  .replaceAll(/(["'(]|\\")\/(images|uploads)\//g, `$1${BASE}/$2/`)
  .replaceAll(`${BASE}${BASE}/`, `${BASE}/`);

let ok = 0;
for (const r of routes) {
  const res = await fetch(`${ORIGIN}${BASE}${r === "/" ? "" : r}`);
  if (!res.ok) { console.log("✘", res.status, r); continue; }
  const dir = path.join(OUT, r);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "index.html"), fix(await res.text()));
  ok++;
}
const nf = await fetch(`${ORIGIN}${BASE}/pagina-inexistente`);
writeFileSync(path.join(OUT, "404.html"), fix(await nf.text()));
cpSync("public", OUT, { recursive: true });
rmSync(path.join(OUT, "uploads"), { recursive: true, force: true });
cpSync(".next-static/static", path.join(OUT, "_next/static"), { recursive: true });
writeFileSync(path.join(OUT, ".nojekyll"), "");
console.log(`${ok}/${routes.length} páginas exportadas para ${OUT}/`);
