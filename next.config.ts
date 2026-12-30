import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      { source: "/readaloud", destination: "/readaloud/index.html" },
      { source: "/readaloud/", destination: "/readaloud/index.html" },
    ];
  },
};

export default nextConfig;
