// Conteúdos institucionais editáveis no painel (Admin → Conteúdos institucionais).
// Valores por omissão; os valores guardados na base de dados têm prioridade.
export const CONTENT_DEFAULTS = {
  slogan: "Transformamos espaços. Criamos experiências.",
  yearsLabel: "10+",
  yearsText: "anos de presença no mercado moçambicano",
  homeAboutTitle: "A arte de transformar o seu espaço",
  homeAboutText:
    "Na D&D, acreditamos que cada espaço tem uma identidade própria. Unimos criatividade, funcionalidade e atenção aos detalhes para desenvolver ambientes que inspiram e proporcionam conforto.",
  aboutIntro:
    "A D&D — Desenho & Decoração é um estúdio de design de interiores, decoração e mobiliário sediado na Matola. Há mais de dez anos que acompanhamos famílias e empresas na criação de espaços com carácter, onde a estética e o quotidiano convivem com naturalidade.",
  aboutHistory:
    "O nosso percurso construiu-se projeto a projeto, na proximidade com quem nos confia a sua casa ou o seu negócio. Ao longo de mais de uma década, aprendemos a ler a luz, o clima e o modo de viver em Moçambique, e é esse conhecimento que hoje se reflete em cada proposta que desenhamos.",
  mission:
    "Criar ambientes que melhoram a forma como as pessoas vivem e trabalham, com soluções de design pensadas ao pormenor e executadas com rigor.",
  vision:
    "Ser a referência de design de interiores e decoração em Moçambique, reconhecida pela qualidade, pelo bom gosto e pela confiança que inspira.",
  values:
    "Rigor||Cada detalhe é pensado, medido e acompanhado até ao fim.\nEscuta||Começamos sempre por compreender quem vai habitar o espaço.\nAutenticidade||Projetos com identidade própria, nunca soluções em série.\nCompromisso||Prazos, orçamento e expectativas tratados com transparência.",
  philosophy:
    "Acreditamos num design sereno: materiais honestos, luz natural, proporções equilibradas e peças que envelhecem bem. Menos ruído, mais intenção.",
} as const;
export type ContentKey = keyof typeof CONTENT_DEFAULTS;

export const PROCESS = [
  ["01", "Consulta inicial", "Ouvimos as suas necessidades, visitamos o espaço e definimos objetivos, prazos e orçamento."],
  ["02", "Desenvolvimento do conceito", "Traduzimos referências e modo de vida numa linguagem visual coerente: materiais, cores e atmosfera."],
  ["03", "Planeamento e apresentação", "Apresentamos layout, visualizações 3D e lista de peças, com orçamento detalhado e calendário."],
  ["04", "Implementação e acompanhamento", "Coordenamos fornecedores, montagem e styling final, até ao último detalhe."],
];
export const BLOG_CATEGORIES = ["Design de interiores", "Decoração", "Tendências", "Organização", "Mobiliário", "Dicas para a casa"];
