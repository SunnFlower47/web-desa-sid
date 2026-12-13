const isProd = process.env.NODE_ENV === 'production';
const r2PublicHost = (process.env.R2_PUBLIC_HOST || 'pub-0a581c22a5f04777b366071e7b30d2ed.r2.dev').trim();

function buildContentSecurityPolicy() {
  const devImgSources = isProd ? '' : ' http://127.0.0.1:8333 http://localhost:8333';
  const devConnectSources = isProd ? '' : ' http://127.0.0.1:* http://localhost:* ws://127.0.0.1:* ws://localhost:*';
  const devScriptEval = isProd ? '' : " 'unsafe-eval'";

  const directives = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${devScriptEval} https://www.google.com https://www.gstatic.com https://www.recaptcha.net`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    `img-src 'self' data: blob: https://*.tile.openstreetmap.org https://unpkg.com https://cdnjs.cloudflare.com https://images.unsplash.com https://www.transparenttextures.com https://api-vilage.sunnflower.site https://*.pemdescibatu2001.online https://${r2PublicHost}${devImgSources}`,
    `connect-src 'self' https://www.google.com https://www.gstatic.com https://www.recaptcha.net https://api-vilage.sunnflower.site https://*.pemdescibatu2001.online${devConnectSources}`,
    "frame-src 'self' https://www.google.com https://www.gstatic.com https://www.recaptcha.net https://recaptcha.net",
    "media-src 'self' data: blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ];

  if (isProd) {
    directives.push('upgrade-insecure-requests');
  }

  return directives.join('; ');
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  productionBrowserSourceMaps: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api-vilage.sunnflower.site',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: r2PublicHost,
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.pemdescibatu2001.online',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    const cspHeaderKey =
      process.env.CSP_REPORT_ONLY === 'true'
        ? 'Content-Security-Policy-Report-Only'
        : 'Content-Security-Policy';

    const securityHeaders = [
      {
        key: cspHeaderKey,
        value: buildContentSecurityPolicy(),
      },
      {
        key: 'X-Frame-Options',
        value: 'SAMEORIGIN',
      },
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
      },
      {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
      },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(self), payment=(), usb=()',
      },
    ];

    if (isProd) {
      securityHeaders.push({
        key: 'Strict-Transport-Security',
        value: 'max-age=31536000; includeSubDomains',
      });
    }

    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
