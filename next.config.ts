import type { NextConfig } from "next";

const config: NextConfig = {
  transpilePackages: ["three"],
  turbopack: { root: __dirname },
  devIndicators: false,
};
export default config;
