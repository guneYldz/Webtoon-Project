/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: false, // Nginx gzip aktif oldugu icin devre disi
  transpilePackages: ['swiper'],
  images: {
    // Optimize edilen görseller 31 gün önbellekte tutulur
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'kaosmanga.net',
        pathname: '/static/**',
      },
      {
        protocol: 'https',
        hostname: 'kaosmanga.net',
        pathname: '/api/static/**',
      },
      {
        protocol: 'https',
        hostname: 'api.kaosmanga.net',
        pathname: '/static/**',
      },
      {
        protocol: 'http',
        hostname: 'kaosmanga.net',
        port: '8000',
        pathname: '/static/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
        pathname: '/static/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8000',
        pathname: '/static/**',
      },
    ],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  async headers() {
    const securityHeaders = [
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    const privateNoStore = [
      { key: "Cache-Control", value: "private, no-store, no-cache, max-age=0, must-revalidate" },
      { key: "CDN-Cache-Control", value: "no-store" },
      { key: "Cloudflare-CDN-Cache-Control", value: "no-store" },
      { key: "Pragma", value: "no-cache" },
    ];
    const publicHtmlCache = [
      {
        key: "Cache-Control",
        value: "public, max-age=0, s-maxage=60, stale-while-revalidate=120, must-revalidate",
      },
    ];
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      { source: "/", headers: publicHtmlCache },
      { source: "/novel/:path*", headers: publicHtmlCache },
      { source: "/webtoon/:path*", headers: publicHtmlCache },
      { source: "/manga/:path*", headers: publicHtmlCache },
      { source: "/admin", headers: privateNoStore },
      { source: "/admin/:path*", headers: privateNoStore },
      { source: "/login-admin", headers: privateNoStore },
      { source: "/login-admin/:path*", headers: privateNoStore },
    ];
  },
  async redirects() {
    return [
      // www → non-www 301 (SEO: tek tercih edilen alan adı)
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.kaosmanga.net" }],
        destination: "https://kaosmanga.net/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
