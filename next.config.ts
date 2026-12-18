import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.DOCKER_BUILD === "1" ? "standalone" : undefined,
  images: {
    qualities: [75, 85, 90, 95, 100],
    // Next.js 16 blocks local image URLs containing query strings unless the
    // route is explicitly allowed. The route validates the `path` parameter.
    localPatterns: [
      {
        pathname: "/images/**",
      },
      {
        pathname: "/api/media",
      },
    ],
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/storage/**",
      },
    ],
  },
};

export default nextConfig;
