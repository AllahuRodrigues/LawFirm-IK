import type { NextConfig } from 'next';

// The pages are built ahead of time, so their inline scripts cannot carry a
// one-time code: 'unsafe-inline' has to stay. Everything from other sites is shut out.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

/** Addresses of the site before December 2026. Search engines and saved links still use them. */
const moved: Array<[from: string, to: string]> = [
  ['/sobre', '/pt/sobre'],
  ['/servicos', '/pt/areas-de-pratica'],
  ['/carreira', '/pt/carreiras'],
  ['/contato', '/pt/contactos'],
  ['/agendar', '/pt/pedir-consulta'],
  ['/entrar', '/pt/contactos'],
  ['/pt/equipa', '/pt/equipa/ibraimo-kante'],
  ['/en/team', '/en/team/ibraimo-kante'],
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The portraits are the heaviest thing on the site, and AVIF halves the portrait on the partner page (93 to 44 KB).
  images: { formats: ['image/avif', 'image/webp'] },
  experimental: { globalNotFound: true },
  // The in-process database is for development and tests. It stays out of the server bundle.
  serverExternalPackages: ['@electric-sql/pglite'],
  outputFileTracingExcludes: { '/**': ['node_modules/@electric-sql/**/*'] },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        source: '/registo/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
        ],
      },
    ];
  },
  async redirects() {
    const home = (locale: string, has?: { type: 'cookie' | 'header'; key: string; value: string }[]) => ({
      source: '/',
      destination: `/${locale}`,
      permanent: false,
      ...(has && { has }),
    });
    return [
      // Applications used to go through the contact form.
      { source: '/contato', has: [{ type: 'query' as const, key: 'assunto' }], destination: '/pt/carreiras', permanent: true },
      ...moved.map(([source, destination]) => ({ source, destination, permanent: true })),
      // "/" goes to the language chosen before, then the browser's, then Portuguese.
      home('en', [{ type: 'cookie', key: 'lang', value: 'en' }]),
      home('pt', [{ type: 'cookie', key: 'lang', value: 'pt' }]),
      home('en', [{ type: 'header', key: 'accept-language', value: 'en.*' }]),
      home('pt'),
    ];
  },
};

export default nextConfig;
