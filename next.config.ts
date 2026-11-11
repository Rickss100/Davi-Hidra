import path from 'path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingRoot: path.resolve(__dirname),
  serverExternalPackages: ['@electric-sql/pglite', 'bcryptjs', 'xlsx'],
  async redirects() {
    return [
      { source: '/perfil', destination: '/definir-objetivos', permanent: false },
      { source: '/transacoes', destination: '/historico', permanent: false },
      { source: '/academia', destination: '/tutorial', permanent: false },
      { source: '/objetivos', destination: '/definir-objetivos', permanent: false }
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=()'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          }
        ]
      },
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, max-age=0'
          }
        ]
      }
    ];
  }
};

export default nextConfig;
