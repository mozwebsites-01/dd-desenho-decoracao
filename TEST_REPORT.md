# Relatório de testes — 1 de dezembro de 2026

Ambiente: macOS (x86_64), Node 22.23.5, build de produção (`next start`), base de dados SQLite com o seed.

## Verificações automáticas
| Verificação | Resultado |
|---|---|
| `npm run typecheck` (tsc) | ✅ sem erros |
| `npm run lint` (ESLint next/core-web-vitals + TS) | ✅ sem erros nem avisos |
| `npm run build` | ✅ concluído. Há avisos do Auth.js/jose sobre o Edge runtime no middleware, que são conhecidos e não afetam o funcionamento. |
| `npm run test:e2e` (`scripts/smoke-test.mjs`) | ✅ **59/59** |

O smoke test cobre: as 25 rotas públicas (incluindo filtros da loja no URL), a página 404, o slogan, o JSON-LD da organização e do produto (MZN), os preços em MT, o filtro por categoria, o sitemap, o robots.txt, o redirecionamento de rotas protegidas, os cabeçalhos de segurança, o login de administrador por credenciais, as 17 páginas do painel, a rejeição de palavra-passe errada e a API de favoritos sem sessão.

## Testes manuais no browser (1440 px e 375 px)
| Fluxo | Resultado |
|---|---|
| Produto → adicionar ao carrinho → carrinho lateral | ✅ |
| Checkout com cupão `BEMVINDO10` e zona Matola: 32 800 − 3 280 + 500 = **30 020 MT** | ✅ total recalculado no servidor |
| Submissão da encomenda com M-Pesa sem credenciais | ✅ encomenda criada, pagamento "A aguardar confirmação" (sem sucesso simulado), stock da variação 3 → 2, utilizações do cupão 0 → 1 |
| Formulário de orçamento: erro de validação, depois envio válido | ✅ mensagem de erro e campos preservados; pedido gravado |
| Menu móvel, homepage e loja a 375 px | ✅ sem scroll horizontal |

## Problemas encontrados e corrigidos
1. O Next.js não compila em caminhos com apóstrofo: o projeto passou para `~/Documents/dd-website`, com um atalho na pasta original.
2. O Tailwind 4 não permite `@apply` de classes personalizadas: passaram a ser declaradas com `@utility`.
3. Importar constantes de um componente cliente para um Server Component causava um erro 500 em `/projetos`: as constantes passaram para `src/lib/project-meta.ts`.
4. Animações de entrada podiam deixar imagens escondidas: foi acrescentado um mecanismo de fallback, e o título do hero passou a ter animação em CSS (visível sem JavaScript, melhor LCP).
5. O React 19 limpava os formulários após um erro de validação: a submissão passou a ser feita sem esse reset (`keep()` em `fields.tsx`).
6. O menu desktop ficava apertado entre 1024 e 1280 px: o menu completo só aparece a partir de 1280 px.
7. Título do hero cortado a 375 px e cartões de produto apertados no telemóvel: tamanhos e layout ajustados.

## Não testado / limitações
- O Playwright não estava instalado. Os testes de interface foram feitos no browser integrado e com o smoke test HTTP.
- Pagamentos M-Pesa/e-Mola reais e envio de e-mails reais não foram testados, porque dependem de credenciais oficiais.
- PostgreSQL não foi testado localmente (não está instalado). O schema é compatível; ver o README.
- O Lighthouse e os Core Web Vitals não foram medidos. Há otimizações aplicadas: `next/image` AVIF/WebP, fontes com `next/font`, Server Components e lazy loading.

## Revisão de design (refinamento)
- Títulos passaram de maiúsculas pesadas para caixa normal, peso médio e tracking apertado. A segunda frase do slogan está em Cormorant itálico.
- As etiquetas deixaram de estar em maiúsculas espaçadas e as linhas decorativas foram removidas. Os botões passaram a texto normal a 14 px.
- Os ícones genéricos dos "pilares" foram removidos e substituídos por colunas numeradas. Os serviços passaram de grelha de cartões a um índice editorial. O CTA final está alinhado à grelha em vez de centrado.
- O espaçamento vertical está uniforme (`py-28 md:py-40` na homepage, `py-28 md:py-36` nas páginas internas) e o container tem 1360 px com margens de 56 px.
- Na grelha de projetos, os pares 7+5 colunas têm a mesma altura, o que alinha as legendas. As categorias da loja estão numa grelha regular de 3 colunas.
- Os filtros de projetos são separadores sublinhados e já não "pills".

## Revisão de design — loja e painel
- **Loja:** o cabeçalho escuro com imagem foi substituído por um cabeçalho claro e editorial (título à esquerda, descrição à direita, linha fina). As categorias passaram a separadores sublinhados, sem barra de scroll visível. Os filtros passaram a listas de texto, e os campos de preço a duas colunas com o botão "Aplicar" por baixo.
- **Cartão de produto:** o nome aparece primeiro, depois a categoria e depois o preço com algarismos tabulares. As etiquetas "Promoção" e "Esgotado" ficaram discretas. Ao passar o rato surge uma faixa branca fina ("Adicionar ao carrinho" e "ver") em vez do botão preto.
- **Produto:** título, preço e variações ficaram mais leves; as variações selecionam-se só por contorno. O WhatsApp passou a link de texto e o ícone de escudo foi removido.
- **Checkout:** as secções são numeradas (01, 02, 03) com linha superior. Os totais usam algarismos tabulares.
- **Painel:** barra lateral clara com o logótipo preto, títulos de peso médio com linha inferior e métricas numa grelha sem espaços vazios.
- Validação: tipos, lint, build e smoke test (59/59) passam. Revisão visual feita em /loja, no produto, em /admin e em /admin/produtos.
