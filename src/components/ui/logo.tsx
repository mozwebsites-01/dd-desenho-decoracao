import Image from "next/image";
import Link from "next/link";

/** Logótipo oficial (proporções preservadas: 860 × 414). */
export function Logo({ variant = "black", className = "h-10 w-auto", link = true }: { variant?: "black" | "white"; className?: string; link?: boolean }) {
  const img = (
    <Image src={`/images/branding/logo-${variant}.svg`} alt="D&D — Desenho & Decoração" width={860} height={414} priority className={className} unoptimized />
  );
  return link ? <Link href="/" aria-label="D&D — Página inicial">{img}</Link> : img;
}
