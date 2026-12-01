// Smoke test HTTP: rotas públicas, SEO, proteção de rotas e autenticação.
// Uso: com o servidor a correr → BASE_URL=http://localhost:3000 npm run test:e2e
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@dd.local";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "Admin12345";
let pass = 0, fail = 0;
const ok = (name, cond, extra = "") => { if (cond) pass++; else fail++; console.log(`${cond ? "✔" : "✘"} ${name}${extra ? ` — ${extra}` : ""}`); };
const get = (p, init) => fetch(BASE + p, { redirect: "manual", ...init });

const publicRoutes = ["/", "/sobre", "/servicos", "/servicos/design-de-interiores", "/projetos", "/projetos?tipo=COMERCIAL", "/projetos/residencia-sommerschield",
  "/loja", "/loja?categoria=mobiliario&ordem=preco-asc&stock=1", "/loja?min=1000&max=5000", "/loja/produto/sofa-linha-polana-3-lugares",
  "/blog", "/blog?categoria=Decora%C3%A7%C3%A3o", "/contactos", "/orcamento", "/carrinho", "/checkout", "/favoritos", "/pesquisa?q=sofa",
  "/legal/privacidade", "/legal/termos", "/legal/entregas-e-devolucoes", "/conta/entrar", "/conta/registar", "/conta/recuperar"];
for (const r of publicRoutes) { const res = await get(r); ok(`GET ${r}`, res.status === 200, String(res.status)); }

ok("404 para rota inexistente", (await get("/nao-existe")).status === 404);
const home = await (await get("/")).text();
ok("Homepage contém slogan", /Transformamos espaços/i.test(home));
ok("Homepage contém JSON-LD da organização", home.includes("application/ld+json"));
ok("Lang pt-MZ", home.includes('lang="pt-MZ"'));
const product = await (await get("/loja/produto/sofa-linha-polana-3-lugares")).text();
ok("Produto contém schema Product com MZN", product.includes('"@type":"Product"') && product.includes('"priceCurrency":"MZN"'));
ok("Produto mostra preço em MT", /68[\s .]?500 MT/.test(product));
const filtered = await (await get("/loja?categoria=iluminacao")).text();
ok("Filtro por categoria reduz resultados", /aria-live="polite">[1-9](<!-- -->)? (<!-- -->)?produtos?/.test(filtered));
const sm = await (await get("/sitemap.xml")).text();
ok("Sitemap lista produtos", sm.includes("/loja/produto/"));
ok("robots.txt bloqueia /admin", (await (await get("/robots.txt")).text()).includes("Disallow: /admin"));

for (const r of ["/admin", "/admin/produtos", "/conta"]) {
  const res = await get(r);
  ok(`Rota protegida ${r} redireciona sem sessão`, res.status === 307 && (res.headers.get("location") ?? "").includes("/conta/entrar"));
}
ok("Cabeçalho X-Frame-Options", (await get("/")).headers.get("x-frame-options") === "SAMEORIGIN");

// Login via Auth.js (credenciais de desenvolvimento do seed)
const csrfRes = await get("/api/auth/csrf");
const { csrfToken } = await csrfRes.json();
const cookie = csrfRes.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
const login = await get("/api/auth/callback/credentials", {
  method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", cookie },
  body: new URLSearchParams({ csrfToken, email: ADMIN_EMAIL, password: ADMIN_PASSWORD, callbackUrl: `${BASE}/admin` }),
});
const session = [cookie, ...login.headers.getSetCookie().map((c) => c.split(";")[0])].join("; ");
const admin = await get("/admin", { headers: { cookie: session } });
ok("Login de administrador dá acesso ao painel", admin.status === 200, String(admin.status));
const adminHtml = await admin.text();
ok("Dashboard mostra métricas", adminHtml.includes("Total de vendas") && adminHtml.includes("Stock baixo"));
for (const r of ["/admin/produtos", "/admin/encomendas", "/admin/r/categorias", "/admin/r/projetos", "/admin/r/servicos", "/admin/r/artigos", "/admin/r/testemunhos", "/admin/r/cupoes", "/admin/r/entregas", "/admin/clientes", "/admin/orcamentos", "/admin/mensagens", "/admin/newsletter", "/admin/definicoes", "/admin/conteudos", "/admin/produtos/novo", "/admin/r/projetos/novo"]) {
  const res = await get(r, { headers: { cookie: session } });
  ok(`Admin ${r}`, res.status === 200, String(res.status));
}
const bad = await get("/api/auth/callback/credentials", {
  method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", cookie },
  body: new URLSearchParams({ csrfToken, email: ADMIN_EMAIL, password: "errada", callbackUrl: `${BASE}/admin` }),
});
ok("Palavra-passe errada não cria sessão", !(bad.headers.get("location") ?? "").endsWith("/admin"));
ok("API de favoritos exige sessão", (await get("/api/favorites", { method: "POST", body: "{}" })).status === 401);

console.log(`\n${pass} passaram, ${fail} falharam`);
process.exit(fail ? 1 : 0);
