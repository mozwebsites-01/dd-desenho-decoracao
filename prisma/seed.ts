/* Seed de desenvolvimento — todo o conteúdo comercial é DEMONSTRATIVO. */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();
const slug = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const TREE: Record<string, { desc: string; subs: string[] }> = {
  "Mobiliário": { desc: "Peças de autor e mobiliário essencial para viver bem.", subs: ["Sofás", "Poltronas", "Cadeiras", "Mesas de jantar", "Mesas de centro", "Camas", "Estantes", "Aparadores", "Mobiliário de escritório"] },
  "Decoração": { desc: "Objetos que dão alma e identidade a cada divisão.", subs: ["Vasos", "Espelhos", "Quadros", "Esculturas", "Objetos decorativos", "Relógios de parede"] },
  "Iluminação": { desc: "Luz desenhada para criar atmosfera.", subs: ["Candeeiros de teto", "Candeeiros de mesa", "Candeeiros de chão", "Iluminação de parede", "Iluminação decorativa"] },
  "Têxteis": { desc: "Texturas naturais para conforto em todas as estações.", subs: ["Cortinas", "Tapetes", "Almofadas", "Mantas", "Roupa de cama"] },
  "Casa e organização": { desc: "Ordem e beleza no dia a dia.", subs: ["Organizadores", "Acessórios para cozinha", "Acessórios para casa de banho", "Cestos", "Acessórios para mesa"] },
  "Exterior": { desc: "Varandas, terraços e jardins pensados para o clima moçambicano.", subs: ["Mobiliário de jardim", "Decoração exterior", "Acessórios para varandas e terraços"] },
};

// [nome, subcategoria, preço MT, kind (imagem), material, cor, dimensões, stock, destaque]
type P = [string, string, number, string, string, string, string, number, boolean?];
const PRODUCTS: P[] = [
  ["Sofá Linha Polana 3 Lugares", "Sofás", 68500, "sofa", "Linho e madeira de eucalipto", "Cinzento grafite", "220 × 92 × 78 cm", 4, true],
  ["Sofá Modular Costa do Sol", "Sofás", 94000, "sofa", "Bouclé e estrutura em pinho", "Branco-pérola", "290 × 160 × 74 cm", 2],
  ["Poltrona Matola Lounge", "Poltronas", 32800, "chair", "Couro natural e nogueira", "Preto", "78 × 82 × 76 cm", 6, true],
  ["Poltrona Bouclé Inhaca", "Poltronas", 27500, "chair", "Bouclé e faia", "Branco-sujo", "74 × 78 × 72 cm", 5],
  ["Cadeira de Jantar Sumaúma", "Cadeiras", 7900, "chair", "Madeira maciça e palhinha", "Natural", "48 × 52 × 80 cm", 24],
  ["Cadeira Contorno Negro", "Cadeiras", 9200, "chair", "Freixo lacado", "Preto", "50 × 54 × 79 cm", 16, true],
  ["Mesa de Jantar Umbila 8 Lugares", "Mesas de jantar", 84000, "table", "Madeira maciça de umbila", "Natural escuro", "240 × 100 × 76 cm", 2, true],
  ["Mesa de Jantar Oval Baía", "Mesas de jantar", 56000, "table", "Carvalho e lacado mate", "Carvalho natural", "200 × 105 × 75 cm", 3],
  ["Mesa de Centro Pedra Negra", "Mesas de centro", 23500, "table", "Mármore preto e aço", "Preto", "110 × 60 × 38 cm", 7],
  ["Mesa de Centro Duo Madeira", "Mesas de centro", 15800, "table", "Nogueira", "Nogueira", "90 × 90 × 35 cm", 8],
  ["Cama Serena Queen", "Camas", 61000, "sofa", "Tecido de linho e pinho", "Areia", "170 × 215 × 110 cm", 3],
  ["Estante Arquivo Aberta", "Estantes", 29800, "frame", "Aço e carvalho", "Preto e natural", "120 × 35 × 190 cm", 4],
  ["Aparador Linear Chamanculo", "Aparadores", 38500, "table", "Nogueira e latão escovado", "Nogueira", "180 × 45 × 78 cm", 3],
  ["Secretária Atelier", "Mobiliário de escritório", 24500, "table", "Carvalho e aço", "Natural e preto", "140 × 70 × 75 cm", 6],
  ["Cadeira de Escritório Ergo Linho", "Mobiliário de escritório", 18900, "chair", "Tecido técnico e alumínio", "Cinzento", "62 × 60 × 98 cm", 10],
  ["Vaso Cerâmico Terra Alta", "Vasos", 3200, "vase", "Cerâmica artesanal", "Terracota", "Ø 24 × 42 cm", 30, true],
  ["Conjunto de Vasos Pedra Lisa", "Vasos", 4600, "vase", "Grés esmaltado", "Branco e preto", "3 peças · até 32 cm", 18],
  ["Espelho Orgânico Lagoa", "Espelhos", 12800, "frame", "Vidro bisotado e carvalho", "Natural", "70 × 110 cm", 9],
  ["Quadro Linhas do Índico", "Quadros", 8900, "frame", "Impressão giclée e moldura em madeira", "Preto e branco", "60 × 80 cm", 12],
  ["Escultura Forma Silenciosa", "Esculturas", 7400, "vase", "Resina mineral", "Branco", "22 × 14 × 38 cm", 7],
  ["Bandeja Decorativa Mafalala", "Objetos decorativos", 2700, "basket", "Madeira de mangueira", "Natural", "45 × 30 cm", 25],
  ["Relógio de Parede Minimal", "Relógios de parede", 3900, "frame", "Alumínio e vidro", "Preto mate", "Ø 40 cm", 14],
  ["Candeeiro Suspenso Cúpula", "Candeeiros de teto", 14500, "lamp", "Alumínio lacado", "Preto", "Ø 45 cm", 10, true],
  ["Candeeiro de Teto Anel", "Candeeiros de teto", 21800, "lamp", "Latão e acrílico difusor", "Dourado escovado", "Ø 70 cm", 4],
  ["Candeeiro de Mesa Seixo", "Candeeiros de mesa", 6800, "lamp", "Cerâmica e linho", "Areia", "Ø 30 × 48 cm", 15],
  ["Candeeiro de Chão Arco", "Candeeiros de chão", 17600, "lamp", "Aço e mármore", "Preto", "180 × 40 × 200 cm", 5],
  ["Aplique de Parede Linha", "Iluminação de parede", 5900, "lamp", "Aço lacado", "Preto", "12 × 18 × 30 cm", 20],
  ["Cortina Linho Natural", "Cortinas", 6200, "textile", "Linho lavado", "Cru", "140 × 270 cm (painel)", 40],
  ["Tapete Tecido à Mão Savana", "Tapetes", 26500, "textile", "Lã e juta", "Bege e carvão", "200 × 300 cm", 6, true],
  ["Almofada Texturada Kanimambo", "Almofadas", 1850, "textile", "Algodão e linho", "Carvão", "50 × 50 cm", 50],
  ["Manta de Algodão Ponte", "Mantas", 3400, "textile", "Algodão orgânico", "Cinzento claro", "130 × 170 cm", 22],
  ["Conjunto de Roupa de Cama Percal", "Roupa de cama", 7800, "textile", "Percal de algodão 300 fios", "Branco", "Queen", 18],
  ["Cesto Entrançado Ilha", "Cestos", 2400, "basket", "Fibra de palmeira", "Natural", "Ø 38 × 40 cm", 35],
  ["Organizador de Bancada Pedra", "Acessórios para cozinha", 2900, "basket", "Mármore", "Branco", "30 × 15 × 10 cm", 20],
  ["Espreguiçadeira Varanda Teca", "Mobiliário de jardim", 32500, "outdoor", "Teca tratada", "Natural", "195 × 70 × 85 cm", 4],
  ["Conjunto de Exterior Terraço 4 Lugares", "Mobiliário de jardim", 71000, "outdoor", "Alumínio e corda náutica", "Grafite", "Mesa Ø 110 cm + 4 cadeiras", 2, true],
  ["Lanterna Exterior Farol", "Decoração exterior", 4200, "lamp", "Aço galvanizado e vidro", "Preto", "Ø 20 × 45 cm", 15],
  ["Floreira Alta Varanda", "Acessórios para varandas e terraços", 5600, "vase", "Fibrocimento", "Cinzento", "40 × 40 × 70 cm", 12],
];

const SERVICES = [
  ["Design de interiores", "Projetos integrais que unem estética, função e identidade, do primeiro esboço à entrega final."],
  ["Decoração residencial", "Casas acolhedoras e cheias de personalidade, com seleção criteriosa de peças, cores e texturas."],
  ["Decoração comercial", "Espaços comerciais que comunicam a sua marca e melhoram a experiência de quem os visita."],
  ["Consultoria de interiores", "Sessões objetivas para orientar escolhas de layout, materiais, cor e iluminação."],
  ["Projetos 3D e visualização", "Visualize o seu espaço antes da obra, com modelação e imagens realistas."],
  ["Mobiliário personalizado", "Peças desenhadas à medida, adaptadas ao espaço, ao uso e ao seu estilo."],
  ["Planeamento de espaços", "Distribuição inteligente de áreas e circulações para aproveitar cada metro quadrado."],
  ["Renovação de ambientes", "Transformações cirúrgicas ou completas, com gestão de fornecedores e acompanhamento."],
] as const;

const PROJECTS: { title: string; type: string; room?: string; location: string; excerpt: string }[] = [
  { title: "Residência Sommerschield", type: "RESIDENCIAL", room: "SALAS", location: "Maputo", excerpt: "Sala de estar serena com luz natural filtrada e uma paleta de pedra e linho." },
  { title: "Apartamento Costa do Sol", type: "RESIDENCIAL", room: "QUARTOS", location: "Maputo", excerpt: "Suite principal com vista para o mar, pensada para o descanso." },
  { title: "Moradia Matola Rio", type: "RESIDENCIAL", room: "COZINHAS", location: "Matola", excerpt: "Cozinha aberta em madeira e pedra, centro da vida familiar." },
  { title: "Showroom Avenida", type: "COMERCIAL", location: "Maputo", excerpt: "Espaço comercial de exposição com percurso fluido e iluminação cénica." },
  { title: "Escritórios Polana Business", type: "ESCRITORIOS", location: "Maputo", excerpt: "Ambiente de trabalho calmo e flexível para equipas híbridas." },
  { title: "Casa de Praia Bilene", type: "RESIDENCIAL", room: "SALAS", location: "Bilene, Gaza", excerpt: "Casa de férias com materiais naturais e transição suave entre interior e exterior." },
  { title: "Restaurante Maré", type: "COMERCIAL", location: "Matola", excerpt: "Restaurante intimista com ambiente noturno e acabamentos escuros." },
  { title: "Penthouse Julius Nyerere", type: "RESIDENCIAL", room: "QUARTOS", location: "Maputo", excerpt: "Quartos com tons quentes, têxteis tácteis e mobiliário à medida." },
];

const POSTS: { title: string; category: string; excerpt: string; content: string }[] = [
  {
    title: "Como escolher a paleta de cores certa para casas com muita luz natural",
    category: "Design de interiores",
    excerpt: "A luz intensa de Maputo muda a forma como vemos a cor. Saiba como tirar partido dela.",
    content: "Em Moçambique, a luz natural é generosa durante quase todo o ano. Isso é uma vantagem, mas também altera a perceção das cores: tons que parecem neutros no catálogo podem tornar-se frios ou demasiado brilhantes em casa.\n\n## Teste sempre no local\nPinte amostras de pelo menos 50 × 50 cm em paredes com orientações diferentes e observe-as de manhã, ao meio-dia e ao fim da tarde.\n\n## Prefira neutros quentes\nBrancos com ligeira base cinzenta ou bege reduzem o encandeamento e criam uma atmosfera mais acolhedora.\n\n## Use o contraste com intenção\nUm elemento escuro — uma parede, uma porta ou uma peça de mobiliário — dá profundidade ao espaço e equilibra a luminosidade.",
  },
  {
    title: "Materiais que resistem ao calor e à humidade da costa",
    category: "Mobiliário",
    excerpt: "Madeiras, tecidos e acabamentos que envelhecem bem num clima tropical.",
    content: "A humidade e as temperaturas elevadas exigem escolhas cuidadosas de materiais.\n\n## Madeiras\nTeca, umbila e outras madeiras densas resistem melhor à variação de humidade. Prefira acabamentos a óleo, fáceis de renovar.\n\n## Tecidos\nLinho e algodão respiram e mantêm-se frescos. Para exterior, procure tecidos técnicos com proteção UV.\n\n## Metais\nAço galvanizado ou alumínio lacado evitam a corrosão em zonas próximas do mar.",
  },
  {
    title: "Cinco regras para uma sala de estar equilibrada",
    category: "Decoração",
    excerpt: "Proporção, circulação e camadas de luz: o essencial para uma sala que funciona.",
    content: "Uma sala bonita é, antes de tudo, uma sala confortável.\n\n## 1. Defina um ponto focal\nPode ser uma janela, uma peça de arte ou a lareira.\n\n## 2. Respeite as circulações\nDeixe pelo menos 80 cm nas passagens principais.\n\n## 3. Tapete à escala\nO tapete deve receber, pelo menos, as pernas da frente de todos os assentos.\n\n## 4. Três camadas de luz\nGeral, de tarefa e de ambiente.\n\n## 5. Menos objetos, mais significado\nEscolha peças com história e deixe espaço para respirar.",
  },
  {
    title: "Tendências de interiores: o regresso do artesanal",
    category: "Tendências",
    excerpt: "Peças feitas à mão, fibras naturais e imperfeição intencional ganham protagonismo.",
    content: "O design contemporâneo está a reencontrar o valor do trabalho manual.\n\n## Fibras naturais\nCestaria, palhinha e tapetes tecidos à mão trazem textura e calor.\n\n## Cerâmica artesanal\nVasos e loiça com pequenas irregularidades tornam cada peça única.\n\n## Valorizar o local\nTrabalhar com artesãos e materiais da região é também uma forma de dar identidade ao espaço.",
  },
  {
    title: "Organização: como ganhar espaço em apartamentos pequenos",
    category: "Organização",
    excerpt: "Soluções simples e elegantes para apartamentos urbanos em Maputo e na Matola.",
    content: "Viver bem em poucos metros quadrados é uma questão de planeamento.\n\n## Use a altura\nEstantes até ao teto e armários superiores libertam o chão.\n\n## Mobiliário com dupla função\nBancos com arrumação, camas com gavetas e mesas extensíveis.\n\n## Cestos e caixas\nUniformize os contentores para criar ordem visual.",
  },
  {
    title: "Preparar a casa para receber: dicas para a época festiva",
    category: "Dicas para a casa",
    excerpt: "Pequenas mudanças que tornam a casa mais acolhedora para família e amigos.",
    content: "Receber bem começa muito antes de pôr a mesa.\n\n## Mesa posta com intenção\nToalhas de linho, loiça neutra e um centro de mesa baixo que não impeça a conversa.\n\n## Luz quente ao fim do dia\nCandeeiros de mesa e velas criam uma atmosfera mais íntima do que a luz de teto.\n\n## Exterior aproveitado\nNa varanda ou no jardim, almofadas e mantas convidam a prolongar a noite.",
  },
];

async function main() {
  await db.$transaction([
    db.orderItem.deleteMany(), db.order.deleteMany(), db.favorite.deleteMany(),
    db.productImage.deleteMany(), db.productVariant.deleteMany(), db.product.deleteMany(),
    db.category.deleteMany(), db.service.deleteMany(), db.project.deleteMany(), db.post.deleteMany(),
    db.coupon.deleteMany(), db.deliveryZone.deleteMany(), db.testimonial.deleteMany(),
  ]);

  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@dd.local").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Admin12345";
  await db.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { name: "Administrador D&D", email: adminEmail, role: "ADMIN", passwordHash: await bcrypt.hash(adminPassword, 12) },
  });

  const catImg: Record<string, string> = {
    "Mobiliário": "mobiliario", "Decoração": "decoracao", "Iluminação": "iluminacao",
    "Têxteis": "texteis", "Casa e organização": "casa-e-organizacao", "Exterior": "exterior",
  };
  const subId: Record<string, string> = {};
  let i = 0;
  for (const [name, { desc, subs }] of Object.entries(TREE)) {
    const parent = await db.category.create({
      data: { name, slug: slug(name), description: desc, image: `/images/categories/${catImg[name]}.webp`, sortOrder: i++ },
    });
    let j = 0;
    for (const s of subs) {
      const c = await db.category.create({ data: { name: s, slug: slug(s), parentId: parent.id, sortOrder: j++ } });
      subId[s] = c.id;
    }
  }

  for (const [idx, [name, sub, price, kind, material, color, dims, stock, featured]] of PRODUCTS.entries()) {
    const isSeat = kind === "sofa" || kind === "chair";
    await db.product.create({
      data: {
        name, slug: slug(name), price, stock, material, color, dimensions: dims,
        sku: `DD-${String(idx + 1).padStart(3, "0")}`,
        featured: Boolean(featured),
        comparePrice: idx % 9 === 4 ? Math.round(price * 1.15 / 100) * 100 : null,
        colors: isSeat ? `${color}, Areia, Carvão` : color,
        description: `${name} — peça demonstrativa da coleção D&D. Combina ${material.toLowerCase()} com linhas sóbrias e proporções pensadas para durar. Ideal para quem procura um ambiente sereno, funcional e com personalidade. Preço, stock e especificações são ilustrativos até confirmação pela D&D.`,
        categoryId: subId[sub],
        images: {
          create: [
            { url: `/images/products/${kind}-a.webp`, alt: `${name} — vista frontal`, sortOrder: 0 },
            { url: `/images/products/${kind}-b.webp`, alt: `${name} — detalhe`, sortOrder: 1 },
          ],
        },
        variants: isSeat
          ? { create: [{ name: color, stock: Math.ceil(stock / 2) }, { name: "Areia", stock: Math.floor(stock / 2) }, { name: "Carvão", stock: 0 }] }
          : undefined,
      },
    });
  }

  for (const [k, [title, excerpt]] of SERVICES.entries()) {
    await db.service.create({
      data: {
        title, slug: slug(title), excerpt, sortOrder: k,
        image: `/images/services/service-${k + 1}.webp`,
        gallery: [1, 2, 3].map((g) => `/images/projects/project-${((k + g) % 8) + 1}-${g}.webp`).join("\n"),
        description: `${excerpt} Trabalhamos lado a lado com cada cliente, desde a primeira conversa até à entrega, garantindo que o resultado reflete o seu modo de viver ou a identidade do seu negócio. (Descrição proposta — a confirmar pela D&D.)`,
        benefits: "Proposta adaptada ao seu espaço e orçamento\nAcompanhamento por um interlocutor dedicado\nSeleção de materiais adequados ao clima local\nGestão de fornecedores e prazos",
        faqs: "Quanto custa este serviço?||O valor depende da dimensão e complexidade do projeto. Após a consulta inicial enviamos uma proposta detalhada.\nTrabalham fora da Matola e de Maputo?||Sim, avaliamos projetos noutras províncias caso a caso.\nQuanto tempo demora?||Depende do âmbito; o calendário é definido e acordado na fase de planeamento.",
      },
    });
  }

  for (const [k, p] of PROJECTS.entries()) {
    const n = k + 1;
    await db.project.create({
      data: {
        ...p, slug: slug(p.title), sortOrder: k, featured: k < 6,
        cover: `/images/projects/project-${n}-1.webp`,
        gallery: [2, 3, 4].map((g) => `/images/projects/project-${n}-${g}.webp`).join("\n"),
        concept: "Um ambiente sereno, construído com materiais naturais, luz suave e peças intemporais. O objetivo foi equilibrar conforto e sofisticação, respeitando a forma como o espaço é vivido no dia a dia.",
        description: `${p.excerpt} Este é um projeto demonstrativo, criado para ilustrar a abordagem da D&D; será substituído por projetos reais da empresa.`,
        area: null, year: null,
      },
    });
  }

  for (const [k, p] of POSTS.entries()) {
    await db.post.create({
      data: { ...p, slug: slug(p.title), cover: `/images/blog/post-${k + 1}.webp`, readMinutes: 4 + (k % 3), publishedAt: new Date(Date.now() - k * 9 * 86400000) },
    });
  }

  await db.deliveryZone.createMany({
    data: [
      { name: "Matola", province: "Maputo Província", fee: 500, eta: "1–3 dias úteis", sortOrder: 0 },
      { name: "Maputo Cidade", province: "Maputo Cidade", fee: 750, eta: "1–3 dias úteis", sortOrder: 1 },
      { name: "Boane, Marracuene e arredores", province: "Maputo Província", fee: 1200, eta: "2–4 dias úteis", sortOrder: 2 },
      { name: "Outras províncias (a combinar)", province: "Outras", fee: 0, eta: "Sob consulta", sortOrder: 3 },
    ],
  });
  await db.coupon.create({ data: { code: "BEMVINDO10", type: "PERCENT", value: 10, minTotal: 5000 } });

  await db.testimonial.create({
    data: { name: "Exemplo de testemunho", role: "Demonstrativo — não publicado", quote: "Este é um testemunho de exemplo para pré-visualização no painel. Substitua por testemunhos verificados antes de publicar.", verified: false, published: false },
  });

  console.log(`Seed concluído. Admin: ${adminEmail}`);
}

main().finally(() => db.$disconnect());
