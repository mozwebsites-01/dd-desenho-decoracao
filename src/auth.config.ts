import type { NextAuthConfig } from "next-auth";

// Configuração compatível com o middleware (edge): sem acesso à base de dados.
export const authConfig = {
  pages: { signIn: "/conta/entrar" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 14 },
  trustHost: true,
  callbacks: {
    jwt({ token, user }) {
      if (user) { token.id = user.id; token.role = (user as { role?: string }).role ?? "CUSTOMER"; }
      return token;
    },
    session({ session, token }) {
      if (session.user) { session.user.id = token.id as string; session.user.role = token.role as string; }
      return session;
    },
    authorized({ auth, request }) {
      const p = request.nextUrl.pathname;
      const role = (auth?.user as { role?: string } | undefined)?.role;
      if (p.startsWith("/admin")) return role === "ADMIN" || role === "EDITOR";
      if (p.startsWith("/conta") && !p.startsWith("/conta/entrar") && !p.startsWith("/conta/registar") && !p.startsWith("/conta/recuperar")) return Boolean(auth?.user);
      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
