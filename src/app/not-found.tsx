import Link from "next/link";
export default function NotFound() {
  return <main className="grid min-h-screen place-content-center gap-6 text-center"><p className="font-display text-7xl font-extrabold">404</p><Link href="/" className="btn-dark">Voltar ao início</Link></main>;
}
