/** Renderização segura de markdown simples (parágrafos e "## " títulos) — sem HTML arbitrário. */
export function SimpleMarkdown({ text }: { text: string }) {
  return (
    <div className="prose-dd">
      {text.split(/\n{2,}/).map((block, i) => {
        const b = block.trim();
        if (b.startsWith("## ")) {
          const [h, ...rest] = b.split("\n");
          return <div key={i}><h2>{h.slice(3)}</h2>{rest.length > 0 && <p>{rest.join(" ")}</p>}</div>;
        }
        return <p key={i}>{b}</p>;
      })}
    </div>
  );
}
