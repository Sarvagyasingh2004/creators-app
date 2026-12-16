import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The small "N" badge would sit on top of the sidebar account block in dev.
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
