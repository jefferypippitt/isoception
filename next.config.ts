import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the chrome logo's shaders
  turbopack: {
    rules: {
      "*.wgsl": { loaders: ["@vgpu/wgsl/loader-webpack"], as: "*.js" },
    },
  },
  // "Open as Markdown": any gallery page's address with .md on the end
  rewrites: async () => [
    {
      source: "/:section(figures|illustrations)/:slug([a-z0-9-]+)\\.md",
      destination: "/md/:section/:slug",
    },
  ],
};

export default createMDX({})(nextConfig);
