/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: ".next", // Фиксируем .next для всех сред
  images: {
    domains: [
      "source.unsplash.com",
      "images.unsplash.com",
      "ext.same-assets.com",
      "ugc.same-assets.com",
    ],
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/storage/**", // Разрешаем пути из /storage/ для локальной разработки
      },
      {
        protocol: "https",
        hostname: "seismic-art.systems",
        pathname: "/storage/**", // Разрешаем пути из /storage/ для продакшена
      },
    ],
  },
};

export default nextConfig;