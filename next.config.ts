import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF is the smaller one. Older browsers get WebP.
    formats: ["image/avif", "image/webp"],
    // Uploaded pictures get a new address when they change, so keep them a month
    minimumCacheTTL: 60 * 60 * 24 * 31,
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
