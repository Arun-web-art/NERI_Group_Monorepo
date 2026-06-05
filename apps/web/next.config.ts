import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingRoot: path.join(process.cwd(), "../.."),
  transpilePackages: ["@neri/analytics", "@neri/auth", "@neri/config", "@neri/types"],
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
