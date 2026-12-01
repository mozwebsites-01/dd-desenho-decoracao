import type { Metadata } from "next";
import { IMAGE_CREDITS } from "@/lib/image-credits";

export const metadata: Metadata = { title: "Créditos de imagens", alternates: { canonical: "/creditos" } };

export default function CreditsPage() {
  return (
    <section className="container-x max-w-3xl pb-28 pt-32 md:pt-40">
      <h1 className="display text-[clamp(2.4rem,5vw,4rem)]">Créditos de imagens</h1>
      <p className="mt-6 text-[15px] leading-[1.7] text-stone">
        As fotografias apresentadas neste site são imagens de exemplo, obtidas no Freepik com licença gratuita, e serão substituídas por fotografias de projetos e produtos reais da D&amp;D.
      </p>
      <ul className="mt-12 divide-y divide-mist border-y border-mist">
        {IMAGE_CREDITS.map((c) => (
          <li key={c.url} className="flex flex-col gap-1 py-4 text-[15px] sm:flex-row sm:justify-between">
            <span>{c.title}</span>
            <a href={c.url} target="_blank" rel="noopener noreferrer" className="link-u text-stone">Imagem de {c.author} no Freepik</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
