import Image from "next/image";
import { Breadcrumbs } from "./breadcrumbs";
import { Reveal } from "./reveal";

export function PageHero({ title, eyebrow, text, image, crumbs }: { title: string; eyebrow: string; text?: string; image: string; crumbs: { label: string; href?: string }[] }) {
  return (
    <section className="relative flex min-h-[62svh] items-end overflow-hidden bg-ink text-white">
      <Image src={image} alt="" fill priority sizes="100vw" className="object-cover opacity-55" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/40" />
      <div className="container-x relative pb-14 pt-40">
        <Breadcrumbs items={crumbs} light />
        <Reveal>
          <p className="eyebrow mt-10 text-white/60">{eyebrow}</p>
          <h1 className="display mt-4 max-w-5xl text-[clamp(2.5rem,7vw,6rem)]">{title}</h1>
          {text && <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{text}</p>}
        </Reveal>
      </div>
    </section>
  );
}
