"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-content-center gap-6 px-6 text-center">
      <p className="font-display text-3xl font-bold">Ocorreu um erro inesperado.</p>
      <p className="text-stone">Tente novamente. Se o problema persistir, contacte-nos.</p>
      <div><button onClick={reset} className="btn-dark">Tentar novamente</button></div>
    </main>
  );
}
