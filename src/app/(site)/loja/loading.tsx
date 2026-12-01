export default function Loading() {
  return (
    <div aria-busy="true" aria-label="A carregar produtos">
      <div className="skeleton h-[52svh]" />
      <div className="container-x grid grid-cols-2 gap-6 py-16 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => <div key={i}><div className="skeleton aspect-[5/6]" /><div className="skeleton mt-4 h-4 w-2/3" /><div className="skeleton mt-2 h-4 w-1/3" /></div>)}
      </div>
    </div>
  );
}
