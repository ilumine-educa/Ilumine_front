import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";
const isProd = process.env.NODE_ENV === "production";

// Evita forçar HTTPS em builds de produção executados localmente via HTTP.
const appOrigin = process.env.APP_ORIGIN?.trim() ?? "";
const isLoopbackOrigin = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(appOrigin);
const enforceHttps = isProd && !isLoopbackOrigin;

const allowedOrigins = (process.env.SERVER_ACTION_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://vlibras.gov.br https://*.vlibras.gov.br${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://vlibras.gov.br https://*.vlibras.gov.br",
  "img-src 'self' data: blob: https://vlibras.gov.br https://*.vlibras.gov.br",
  "font-src 'self' data: https://vlibras.gov.br https://*.vlibras.gov.br",
  `connect-src 'self' ${isDev ? "ws: wss: " : ""}https://vlibras.gov.br https://*.vlibras.gov.br`,
  "media-src 'self' blob: data: https://vlibras.gov.br https://*.vlibras.gov.br",
  "worker-src 'self' blob:",
  "frame-src https://vlibras.gov.br https://*.vlibras.gov.br",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "manifest-src 'self'",
  ...(enforceHttps ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-XSS-Protection", value: "0" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: "X-Download-Options", value: "noopen" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=(), interest-cohort=()",
  },
  ...(enforceHttps
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
    : []),
];

const privateHeaders = [
  { key: "Cache-Control", value: "no-store, max-age=0, must-revalidate" },
  { key: "Pragma", value: "no-cache" },
  { key: "Expires", value: "0" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    agentFeedback: true,
    serverActions: {
      // Formulários desta aplicação são pequenos; 64 KB é suficiente.
      bodySizeLimit: "64kb",
      ...(allowedOrigins.length ? { allowedOrigins } : {}),
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        // Páginas públicas: política de referência padrão.
        source: "/((?!auth|dashboard|escolha-perfil|escolher-jogo).*)",
        headers: [{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }],
      },
      {
        // Área autenticada e fluxo de autenticação: nunca cachear nem indexar.
        source: "/auth/:path*",
        headers: privateHeaders,
      },
      {
        source: "/dashboard/:path*",
        headers: privateHeaders,
      },
      {
        source: "/escolha-perfil/:path*",
        headers: privateHeaders,
      },
      {
        source: "/escolher-jogo/:path*",
        headers: privateHeaders,
      },
    ];
  },
};

export default nextConfig;
