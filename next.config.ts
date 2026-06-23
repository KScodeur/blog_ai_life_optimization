import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  redirects: async () => [
    {
      source: "/:path*",
      has: [{ type: "host", value: "www.kernoly.com" }],
      destination: "https://kernoly.com/:path*",
      permanent: true,
    },
  ],
  // Disable verbose logging in production to protect sensitive data
  logging: {
    fetches: {
      fullUrl: process.env.NODE_ENV !== 'production',
    },
  },
};

export default nextConfig;
