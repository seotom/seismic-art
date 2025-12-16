/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: ".next", // Фиксируем .next для всех сред
  transpilePackages: ['@supabase/supabase-js'],
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    return config;
  },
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
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**", // Разрешаем пути из Supabase Storage (любой проект)
      },
      // Если wildcard не работает, добавьте конкретный домен вашего Supabase проекта:
      // {
      //   protocol: "https",
      //   hostname: "ovhugmdezqzdzzeejqen.supabase.co",
      //   pathname: "/storage/v1/object/public/**",
      // },
    ],
  },
};

export default nextConfig;
