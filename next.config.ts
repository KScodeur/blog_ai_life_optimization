import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  i18n: {
    locales: ["fr"],
    defaultLocale: "fr",
    localeDetection: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
