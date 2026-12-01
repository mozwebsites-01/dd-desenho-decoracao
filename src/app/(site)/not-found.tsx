import Link from "next/link";
export default function NotFound() {
  return (
    <section className="container-x grid min-h-[80svh] place-content-center py-32 text-center">
      <p className="font-display text-[clamp(6rem,20vw,14rem)] font-medium tracking-tight leading-none tracking-tighter">404</p>
      <p className="mt-4 text-lg text-stone">Esta página não existe ou foi movida.</p>
      <div className="mt-10 flex justify-center gap-3"><Link href="/" className="btn-dark">Voltar ao início</Link><Link href="/loja" className="btn-outline">Ver a loja</Link></div>
    </section>
  );
}
