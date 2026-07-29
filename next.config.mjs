/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Oculta el indicador de dev tools de Next.js (el círculo con la "N").
  devIndicators: false,
  images: {
    // TMDB sirve las imágenes (portadas/backdrops) desde este host.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**",
      },
    ],
  },
  experimental: {
    // Mantener las dependencias de servidor fuera del bundle del cliente.
    serverActions: {
      bodySizeLimit: "1mb",
    },
  },
};

export default nextConfig;
