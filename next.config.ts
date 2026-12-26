import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // "Open as Markdown": any gallery page's address with .md on the end
  rewrites: async () => [
    {
      source: "/:section(figures|illustrations)/:slug([a-z0-9-]+)\\.md",
      destination: "/md/:section/:slug",
    },
  ],
};

export default createMDX({})(nextConfig);
