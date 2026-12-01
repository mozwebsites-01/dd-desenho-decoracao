// Configuração declarativa dos recursos geridos no painel (CRUD genérico).
export type FieldType = "text" | "textarea" | "number" | "bool" | "select" | "image" | "lines" | "date" | "money";
export type FieldDef = { name: string; label: string; type: FieldType; required?: boolean; options?: { value: string; label: string }[]; hint?: string; optionsFrom?: "parentCategories" };
export type ResourceDef = {
  key: string; label: string; singular: string; model: string; slugFrom?: string;
  orderBy: Record<string, "asc" | "desc">; columns: string[]; fields: FieldDef[]; adminOnly?: boolean; revalidate: string[];
};

const PROJECT_TYPES = [{ value: "RESIDENCIAL", label: "Residencial" }, { value: "COMERCIAL", label: "Comercial" }, { value: "ESCRITORIOS", label: "Escritórios" }];
const ROOMS = [{ value: "", label: "—" }, { value: "SALAS", label: "Salas" }, { value: "QUARTOS", label: "Quartos" }, { value: "COZINHAS", label: "Cozinhas" }];
const BLOG_CATS = ["Design de interiores", "Decoração", "Tendências", "Organização", "Mobiliário", "Dicas para a casa"].map((v) => ({ value: v, label: v }));

export const RESOURCES: Record<string, ResourceDef> = {
  categorias: {
    key: "categorias", label: "Categorias", singular: "categoria", model: "category", slugFrom: "name", orderBy: { sortOrder: "asc" },
    columns: ["name", "slug", "sortOrder"], revalidate: ["/", "/loja"],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "slug", label: "Slug (URL)", type: "text", hint: "Gerado automaticamente se vazio." },
      { name: "parentId", label: "Categoria principal", type: "select", optionsFrom: "parentCategories", hint: "Deixe vazio para uma categoria principal." },
      { name: "description", label: "Descrição", type: "textarea" },
      { name: "image", label: "Imagem", type: "image" },
      { name: "sortOrder", label: "Ordem", type: "number" },
    ],
  },
  servicos: {
    key: "servicos", label: "Serviços", singular: "serviço", model: "service", slugFrom: "title", orderBy: { sortOrder: "asc" },
    columns: ["title", "published", "sortOrder"], revalidate: ["/", "/servicos"],
    fields: [
      { name: "title", label: "Título", type: "text", required: true },
      { name: "slug", label: "Slug (URL)", type: "text" },
      { name: "excerpt", label: "Resumo", type: "textarea", required: true },
      { name: "description", label: "Descrição", type: "textarea", required: true },
      { name: "benefits", label: "Benefícios", type: "lines", hint: "Um por linha." },
      { name: "faqs", label: "Perguntas frequentes", type: "lines", hint: "Uma por linha no formato: Pergunta||Resposta" },
      { name: "image", label: "Imagem principal", type: "image", required: true },
      { name: "gallery", label: "Galeria", type: "lines", hint: "Um URL de imagem por linha." },
      { name: "sortOrder", label: "Ordem", type: "number" },
      { name: "published", label: "Publicado", type: "bool" },
    ],
  },
  projetos: {
    key: "projetos", label: "Projetos", singular: "projeto", model: "project", slugFrom: "title", orderBy: { sortOrder: "asc" },
    columns: ["title", "type", "isDemo", "published"], revalidate: ["/", "/projetos"],
    fields: [
      { name: "title", label: "Título", type: "text", required: true },
      { name: "slug", label: "Slug (URL)", type: "text" },
      { name: "type", label: "Tipo", type: "select", options: PROJECT_TYPES, required: true },
      { name: "room", label: "Espaço", type: "select", options: ROOMS },
      { name: "location", label: "Localização", type: "text", required: true },
      { name: "year", label: "Ano", type: "text" },
      { name: "area", label: "Área", type: "text" },
      { name: "excerpt", label: "Resumo", type: "textarea", required: true },
      { name: "concept", label: "Conceito", type: "textarea", required: true },
      { name: "description", label: "Descrição", type: "textarea", required: true },
      { name: "cover", label: "Imagem de capa", type: "image", required: true },
      { name: "gallery", label: "Galeria", type: "lines", hint: "Um URL por linha." },
      { name: "beforeImage", label: "Imagem antes", type: "image" },
      { name: "afterImage", label: "Imagem depois", type: "image" },
      { name: "sortOrder", label: "Ordem", type: "number" },
      { name: "isDemo", label: "Demonstrativo", type: "bool", hint: "Desmarque quando for um projeto real da D&D." },
      { name: "featured", label: "Destaque na homepage", type: "bool" },
      { name: "published", label: "Publicado", type: "bool" },
    ],
  },
  artigos: {
    key: "artigos", label: "Artigos", singular: "artigo", model: "post", slugFrom: "title", orderBy: { publishedAt: "desc" },
    columns: ["title", "category", "published"], revalidate: ["/blog"],
    fields: [
      { name: "title", label: "Título", type: "text", required: true },
      { name: "slug", label: "Slug (URL)", type: "text" },
      { name: "category", label: "Categoria", type: "select", options: BLOG_CATS, required: true },
      { name: "excerpt", label: "Resumo", type: "textarea", required: true },
      { name: "content", label: "Conteúdo", type: "textarea", required: true, hint: "Parágrafos separados por linha em branco. Títulos começam por “## ”." },
      { name: "cover", label: "Imagem de capa", type: "image", required: true },
      { name: "readMinutes", label: "Minutos de leitura", type: "number" },
      { name: "publishedAt", label: "Data de publicação", type: "date" },
      { name: "published", label: "Publicado", type: "bool" },
    ],
  },
  testemunhos: {
    key: "testemunhos", label: "Testemunhos", singular: "testemunho", model: "testimonial", orderBy: { createdAt: "desc" },
    columns: ["name", "verified", "published"], revalidate: ["/"],
    fields: [
      { name: "name", label: "Nome do cliente", type: "text", required: true },
      { name: "role", label: "Contexto (ex.: Moradia, Matola)", type: "text" },
      { name: "quote", label: "Testemunho", type: "textarea", required: true },
      { name: "verified", label: "Verificado (cliente real, com autorização)", type: "bool" },
      { name: "published", label: "Publicado", type: "bool", hint: "Só aparece no site se estiver verificado E publicado." },
    ],
  },
  cupoes: {
    key: "cupoes", label: "Cupões", singular: "cupão", model: "coupon", orderBy: { code: "asc" },
    columns: ["code", "type", "value", "uses", "active"], revalidate: [],
    fields: [
      { name: "code", label: "Código", type: "text", required: true },
      { name: "type", label: "Tipo", type: "select", options: [{ value: "PERCENT", label: "Percentagem" }, { value: "FIXED", label: "Valor fixo (MT)" }], required: true },
      { name: "value", label: "Valor", type: "number", required: true },
      { name: "minTotal", label: "Compra mínima (MT)", type: "money" },
      { name: "maxUses", label: "Utilizações máximas", type: "number" },
      { name: "expiresAt", label: "Expira em", type: "date" },
      { name: "active", label: "Ativo", type: "bool" },
    ],
  },
  entregas: {
    key: "entregas", label: "Zonas de entrega", singular: "zona", model: "deliveryZone", orderBy: { sortOrder: "asc" },
    columns: ["name", "fee", "eta", "active"], revalidate: [],
    fields: [
      { name: "name", label: "Nome", type: "text", required: true },
      { name: "province", label: "Província", type: "text", required: true },
      { name: "fee", label: "Taxa (MT, 0 = a combinar)", type: "money", required: true },
      { name: "eta", label: "Prazo estimado", type: "text", required: true },
      { name: "sortOrder", label: "Ordem", type: "number" },
      { name: "active", label: "Ativa", type: "bool" },
    ],
  },
};
