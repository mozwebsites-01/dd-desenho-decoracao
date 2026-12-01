import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/conta", "/checkout", "/carrinho", "/encomenda", "/favoritos", "/pesquisa", "/api"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
