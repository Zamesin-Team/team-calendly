import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // k3s: образ собирается из .next/standalone (см. Dockerfile)
  output: "standalone",
};

export default nextConfig;
