# D&D — Desenho & Decoração · Website oficial

Plataforma completa da D&D (Matola, Maputo, Moçambique). Inclui o website institucional, o portfólio, a loja online com checkout adaptado a Moçambique, a área de cliente e o painel administrativo.

> **Conteúdo demonstrativo.** Produtos, preços, projetos, descrições de serviços e imagens são ilustrativos e estão identificados como tal no site. Substitua-os no painel antes de publicar.

## Tecnologias
Next.js 15 (App Router, Server Components, Server Actions) · TypeScript · Tailwind CSS 4 · Framer Motion · Lucide · Prisma 6 · SQLite (desenvolvimento) / PostgreSQL (produção) · Auth.js v5 · Zod · React Hook Form.

## Estrutura
```
prisma/            schema.prisma, seed.ts (conteúdo demonstrativo)
scripts/           generate-placeholders.mjs, smoke-test.mjs
public/images/     hero, products, projects, categories, services, blog, branding
src/app/(site)/    páginas públicas (início, sobre, serviços, projetos, loja, blog, contactos, conta…)
src/app/admin/     painel administrativo (protegido)
src/app/api/       Auth.js e favoritos
src/components/    layout, home, shop, forms, admin, ui
src/server/        server actions (público, loja, conta, admin)
src/lib/           base de dados, validação, pagamentos, e-mail, rate limit, SEO, conteúdos
src/admin/         configuração declarativa do CRUD do painel
```

## Executar localmente
Requisitos: Node.js 20 ou superior.

> ⚠️ **O caminho da pasta não pode conter apóstrofos (`'`).** O Next.js falha a compilar nesse caso. Por isso o projeto está em `~/Documents/dd-website`, com um atalho na pasta original.

```bash
cp .env.example .env            # e defina AUTH_SECRET (openssl rand -base64 32)
npm install
npm run setup                   # cria a base de dados e carrega o conteúdo demonstrativo
npm run dev                     # http://localhost:3000
```
Painel: `http://localhost:3000/admin`, com o utilizador definido em `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` no `.env`. **Altere a palavra-passe antes de qualquer publicação.**

Outros comandos: `npm run lint`, `npm run typecheck`, `npm run build`, `npm start`, `npm run test:e2e` (com o servidor a correr), `npm run images` (regenera as imagens provisórias).

> Não corra `next dev` e `next start` em simultâneo na mesma pasta, porque partilham `.next/`.

## Configuração
- **Contactos, WhatsApp, redes sociais, horário, métodos de pagamento, levantamento na loja e dados bancários:** Admin → Definições. O WhatsApp aceita só números; o indicativo +258 é acrescentado automaticamente.
- **Zonas e taxas de entrega:** Admin → Zonas de entrega.
- **Textos institucionais** (slogan, "10+ anos", sobre, missão, visão, valores, filosofia): Admin → Conteúdos institucionais.
- **Banner da homepage:** Admin → Definições → Homepage.
- **Categorias, produtos (variações, stock, promoções, fotografias), cupões, projetos, serviços, artigos e testemunhos:** cada um tem a sua secção no painel.
- **Testemunhos:** só aparecem no site quando estão marcados como *verificados* **e** *publicados*.
- **Funções:** Cliente, Editor (gere conteúdos e encomendas) e Administrador (também definições, clientes e eliminações).

## Publicação em produção
1. Em `prisma/schema.prisma` mude `provider = "sqlite"` para `"postgresql"`. Defina `DATABASE_URL` (Neon, Supabase, RDS…).
2. Defina no fornecedor de alojamento: `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL` (domínio final, usado no sitemap, canonical e Open Graph) e as restantes variáveis de `.env.example`.
3. Corra `npx prisma db push` (ou migrações) e, se quiser o conteúdo demonstrativo, `npm run db:seed`.
4. Faça o build (`npm run build`) e arranque com `npm start`. Funciona em Vercel, Railway, Render ou numa VPS com Node 20.
5. **Uploads:** as imagens carregadas no painel são gravadas em `public/uploads/`. Em plataformas serverless (por exemplo, Vercel) o disco não é persistente: use uma VPS/contentor com volume, ou adapte `saveImage` (`src/server/public-actions.ts`) para S3, R2 ou Cloudinary.
6. **Rate limiting:** é feito em memória, por instância. Com várias instâncias, troque `src/lib/rate-limit.ts` por Redis ou Upstash.

## Integrações que dependem de credenciais reais
| Integração | Estado | Variáveis | Onde |
|---|---|---|---|
| M-Pesa (Vodacom) | Arquitetura pronta. Sem credenciais, a encomenda fica "A aguardar confirmação" e a equipa confirma manualmente. **Não há pagamentos simulados.** | `MPESA_API_HOST`, `MPESA_API_KEY`, `MPESA_PUBLIC_KEY`, `MPESA_SERVICE_PROVIDER_CODE` | `src/lib/payments.ts` |
| e-Mola (Movitel) | Igual ao M-Pesa | `EMOLA_API_KEY`, `EMOLA_MERCHANT_ID` | `src/lib/payments.ts` |
| E-mail (notificações de encomendas, orçamentos, contactos e recuperação de palavra-passe) | Sem chave, a notificação é registada no log. Em desenvolvimento, o link de recuperação aparece na consola. | `RESEND_API_KEY`, `NOTIFY_EMAIL`, `MAIL_FROM` | `src/lib/mail.ts` |
| WhatsApp | Funciona já com o `wa.me`. Sem número configurado, o cliente escolhe o contacto. | `NEXT_PUBLIC_WHATSAPP_NUMBER` ou Admin | `src/lib/site.ts` |
| Mapa | Usa o OpenStreetMap com a área geral da Matola, sem chave | n/a | `/contactos` |
| Fotografias reais | Imagens provisórias geradas localmente | n/a | `IMAGE_CREDITS.md` |

## Segurança
Validação Zod em todas as server actions. Verificação de sessão e função no middleware **e** no servidor (`requireStaff` / `requireUser`). Palavras-passe com bcrypt (custo 12). Rate limiting em login, registo, recuperação, contacto, orçamento, newsletter e encomendas. Honeypot anti-spam. Uploads validados por tipo MIME **e** assinatura binária (JPG/PNG/WebP, até 5 MB) e gravados com nomes aleatórios. Preços, stock e cupões recalculados no servidor, com reserva de stock atómica. Reposição de stock ao cancelar. Cabeçalhos de segurança (HSTS, nosniff, frame-options, referrer-policy). Tokens de recuperação guardados como hash, com expiração de 1 hora. Os segredos nunca são expostos ao frontend.
