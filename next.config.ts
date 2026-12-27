import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  // The staff pages lived here before. Bookmarks and old links keep working.
  redirects: async () => [
    { source: "/admin-access/:path*", destination: "/dashboard/:path*", permanent: true },
  ],
  experimental: {
    scrollRestoration: true,
  },
};

export default nextConfig;
