import { startTransition } from "react";
export function Field({ label, name, error, required, children, hint }: { label: string; name: string; error?: string[]; required?: boolean; children?: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}{required && <span aria-hidden> *</span>}</label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-stone">{hint}</p>}
      {error && <p id={`${name}-err`} role="alert" className="mt-1.5 text-xs text-red-700">{error[0]}</p>}
    </div>
  );
}
export function Input({ name, error, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { name: string; error?: string[] }) {
  return <input id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-err` : undefined} className="field" {...rest} />;
}
export function Honeypot() {
  return <div aria-hidden className="absolute left-[-9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>;
}

/** Submete sem o reset automático do React 19 (preserva o que o utilizador escreveu em caso de erro). */
export function keep(dispatch: (fd: FormData) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
}
