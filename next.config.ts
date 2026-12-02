import type { NextConfig } from "next";

// Static export so the site can be hosted on any static host (e.g. GitHub Pages).
// When deploying to a project page, set NEXT_PUBLIC_BASE_PATH=/ClearLane-Auto at build time.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath,
  assetPrefix: basePath || undefined,
};

export default nextConfig;
