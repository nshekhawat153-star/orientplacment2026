import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Website API needs no key, only the host. Fall back to ORION_RESUME_API_URL so one variable is enough.
  // Only the host is exposed to the browser; ORION_RESUME_API_KEY is never referenced here.
  env: {
    NEXT_PUBLIC_ORION_API_URL: process.env.NEXT_PUBLIC_ORION_API_URL || process.env.ORION_RESUME_API_URL || "",
  },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
