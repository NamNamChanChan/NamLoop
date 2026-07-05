import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  images: {
    // The Worker runtime doesn't run Next's image optimizer; serve the
    // (already small) external YouTube thumbnails directly.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "img.youtube.com" },
    ],
  },
};

export default nextConfig;
// Test
// Enables Cloudflare bindings during `next dev`; a no-op for build/production.
initOpenNextCloudflareForDev();
