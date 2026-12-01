import type { Metadata } from "next";
import { LoginForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "Entrar", robots: { index: false } };
export default async function Page(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await props.searchParams;
  return (
    <section className="container-x grid min-h-[80svh] max-w-md place-content-center py-32">
      <h1 className="display mb-10 text-4xl">Entrar</h1>
      <LoginForm callbackUrl={sp.callbackUrl} />
    </section>
  );
}
