import type { Metadata } from "next";
import { db } from "@/lib/db";
import { PageHero } from "@/components/ui/page-hero";
import { ProjectGallery } from "@/components/home/project-gallery";
import { PROJECT_FILTERS } from "@/lib/project-meta";
import { DemoNote } from "@/components/ui/demo-note";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Projetos de design de interiores",
  description: "Portfólio de projetos residenciais, comerciais e de escritórios da D&D em Maputo, na Matola e em Moçambique.",
  alternates: { canonical: "/projetos" },
};

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const { tipo } = await searchParams;
  const projects = await db.project.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });
  const initial = PROJECT_FILTERS.some((f) => f.id === tipo) ? tipo! : "TODOS";
  return (
    <>
      <PageHero eyebrow="Portfólio" title="Projetos" text="Uma revista de espaços: casas, lojas e escritórios desenhados com rigor." image="/images/projects/project-1-2.webp" crumbs={[{ label: "Projetos" }]} />
      <section className="container-x py-20 md:py-28">
        <div className="mb-10"><DemoNote>Os projetos apresentados são demonstrativos até serem substituídos por trabalhos reais da D&D.</DemoNote></div>
        <ProjectGallery projects={projects} initial={initial} />
      </section>
    </>
  );
}
