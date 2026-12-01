import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/page-hero";
import { SimpleMarkdown } from "@/lib/markdown";
import { getSettings } from "@/lib/site";

const NOTE = "Documento-modelo a rever juridicamente pela D&D antes da publicação definitiva.";
const DOCS: Record<string, { title: string; body: string }> = {
  privacidade: {
    title: "Política de privacidade",
    body: `${NOTE}\n\n## Dados que recolhemos\nNome, contactos, endereço de entrega, histórico de encomendas e mensagens que nos envia através dos formulários.\n\n## Finalidade\nResponder a pedidos, processar encomendas, prestar serviços e, se o autorizar, enviar a newsletter.\n\n## Partilha\nOs dados apenas são partilhados com prestadores necessários à entrega ou ao pagamento.\n\n## Conservação e segurança\nConservamos os dados apenas pelo tempo necessário e aplicamos medidas técnicas para os proteger. As palavras-passe são guardadas de forma cifrada.\n\n## Os seus direitos\nPode solicitar acesso, retificação ou eliminação dos seus dados através da página de contactos.`,
  },
  termos: {
    title: "Termos e condições",
    body: `${NOTE}\n\n## Âmbito\nEstes termos regulam a utilização do website e as compras na loja online da D&D.\n\n## Preços\nOs preços são apresentados em meticais (MT). Preço e disponibilidade são confirmados no momento da encomenda.\n\n## Encomendas\nA encomenda só é considerada confirmada após validação pela D&D e confirmação do pagamento, exceto pagamento na entrega.\n\n## Propriedade intelectual\nOs conteúdos do website pertencem à D&D ou aos respetivos autores.`,
  },
  "entregas-e-devolucoes": {
    title: "Entregas e devoluções",
    body: `${NOTE}\n\n## Zonas de entrega\nEntregamos na Matola, em Maputo e arredores. Outras províncias mediante consulta. As taxas são apresentadas no checkout.\n\n## Prazos\nOs prazos indicados são estimativas e podem variar conforme stock e localização.\n\n## Devoluções\nPode solicitar a devolução de artigos não personalizados em bom estado, na embalagem original, dentro do prazo a definir pela D&D. Peças feitas por medida não são aceites para devolução, salvo defeito.\n\n## Danos no transporte\nVerifique a encomenda no momento da entrega e comunique qualquer dano de imediato.`,
  },
};

export function generateStaticParams() { return Object.keys(DOCS).map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = DOCS[(await params).slug];
  return d ? { title: d.title, alternates: { canonical: `/legal/${(await params).slug}` } } : {};
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const d = DOCS[(await params).slug];
  if (!d) notFound();
  const s = await getSettings();
  return (
    <>
      <PageHero eyebrow="Informação legal" title={d.title} image="/images/hero/hero-2.webp" crumbs={[{ label: d.title }]} />
      <section className="container-x mx-auto max-w-3xl py-20">
        <SimpleMarkdown text={d.body} />
        {s.email && <p className="mt-10 text-stone">Contacto: <a className="underline" href={`mailto:${s.email}`}>{s.email}</a></p>}
      </section>
    </>
  );
}
