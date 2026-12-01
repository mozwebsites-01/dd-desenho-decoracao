import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

// STATIC_DEMO=1: versão estática para GitHub Pages (ver scripts/export-static.mjs).
const STATIC = process.env.STATIC_DEMO === "1";
const BASE = process.env.STATIC_BASE_PATH ?? "/dd-desenho-decoracao";

const nextConfig: NextConfig = {
  ...(STATIC ? { basePath: BASE, distDir: ".next-static" } : {}),
  images: STATIC ? { unoptimized: true } : { formats: ["image/avif", "image/webp"], minimumCacheTTL: 60 * 60 * 24 * 30 },
  experimental: { serverActions: { bodySizeLimit: "12mb" } },
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
