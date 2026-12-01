import { Reveal } from "./reveal";

/** Cabeçalho editorial: etiqueta discreta + título em caixa normal, sem ornamentos. */
export function SectionHead({ eyebrow, title, text, light, align = "left", index }: { eyebrow: string; title: string; text?: string; light?: boolean; align?: "left" | "center"; index?: string }) {
  const muted = light ? "text-white/55" : "text-stone";
  return (
    <Reveal className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p className={`eyebrow mb-6 flex gap-3 ${align === "center" ? "justify-center" : ""} ${muted}`}>
        {index && <span className={light ? "text-white" : "text-ink"}>{index}</span>}{eyebrow}
      </p>
      <h2 className={`display text-[clamp(2.1rem,4.4vw,3.75rem)] ${light ? "text-white" : ""}`}>{title}</h2>
      {text && <p className={`mt-6 max-w-[34rem] text-[17px] leading-[1.7] ${align === "center" ? "mx-auto" : ""} ${muted}`}>{text}</p>}
    </Reveal>
  );
}
