export function DemoNote({ children, light }: { children?: React.ReactNode; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-[12px] ${light ? "text-white/60" : "text-stone"}`}>
      <span className="demo-badge">Demonstrativo</span>
      {children ?? "Conteúdo ilustrativo, a substituir por informação confirmada pela D&D."}
    </p>
  );
}
