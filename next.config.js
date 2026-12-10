/** @type {import('next').NextConfig} */

// Cabeceras de seguridad para todas las páginas.
const securityHeaders = [
  // Nadie puede meter la web en un iframe (protege contra clickjacking).
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  // El navegador no "adivina" tipos de archivo: un .png siempre se trata como imagen.
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Al salir hacia otra web solo se envía el dominio, no la URL completa.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // La web no necesita cámara, micrófono ni ubicación.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // Solo HTTPS durante dos años, también en subdominios.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }
];

module.exports = {
  reactStrictMode: true,
  // No anunciar "X-Powered-By: Next.js" (menos información para un atacante).
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Las páginas de admin no deben aparecer en buscadores.
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }
    ];
  }
};
