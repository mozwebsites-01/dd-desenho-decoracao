import { requireStaff } from "@/lib/guard";
import { getContent } from "@/lib/data";
import { SettingsForm, type SField } from "@/components/admin/settings-form";
import { AdminTitle } from "@/components/admin/ui";

const F: SField[] = [
  { group: "Marca", name: "content.slogan", label: "Slogan" },
  { group: "Marca", name: "content.yearsLabel", label: "Destaque de experiência (ex.: 10+)" },
  { group: "Marca", name: "content.yearsText", label: "Texto do destaque" },
  { group: "Homepage — Sobre", name: "content.homeAboutTitle", label: "Título" },
  { group: "Homepage — Sobre", name: "content.homeAboutText", label: "Texto", type: "textarea" },
  { group: "Página Sobre Nós", name: "content.aboutIntro", label: "Apresentação", type: "textarea" },
  { group: "Página Sobre Nós", name: "content.aboutHistory", label: "História", type: "textarea" },
  { group: "Página Sobre Nós", name: "content.mission", label: "Missão", type: "textarea" },
  { group: "Página Sobre Nós", name: "content.vision", label: "Visão", type: "textarea" },
  { group: "Página Sobre Nós", name: "content.values", label: "Valores", type: "textarea", hint: "Um por linha: Título||Descrição" },
  { group: "Página Sobre Nós", name: "content.philosophy", label: "Filosofia de design", type: "textarea" },
];

export default async function ContentPage() {
  await requireStaff();
  const c = await getContent();
  const values = Object.fromEntries(Object.entries(c).map(([k, v]) => [`content.${k}`, v]));
  return (
    <>
      <AdminTitle title="Conteúdos institucionais" sub="Textos da marca usados na homepage e na página Sobre Nós." />
      <SettingsForm fields={F} values={values} scope="content" />
    </>
  );
}
