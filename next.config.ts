import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Website API needs no key, only the host. Fall back to ORION_RESUME_API_URL so one variable is enough.
  // Only the host is exposed to the browser; ORION_RESUME_API_KEY is never referenced here.
  env: {
    NEXT_PUBLIC_ORION_API_URL: process.env.NEXT_PUBLIC_ORION_API_URL || process.env.ORION_RESUME_API_URL || "",
  },
  /* config options here */
  cacheComponents: true,
  // The old per-city "where to post" / "where to hire" pages were replaced by two national guides.
  // `:path*` also matches the bare path, and never matches /where-to-post-a-job (different segment).
  async redirects() {
    return [
      { source: "/where-to-post/:path*", destination: "/where-to-post-a-job", permanent: true },
      { source: "/where-to-hire/:path*", destination: "/where-to-hire-from", permanent: true },
      // Salary guides and hiring kits are now single lead-magnet pages. `:path+` needs at least one
      // segment, so the main pages themselves are NOT redirected.
      { source: "/salaries/:path+", destination: "/salaries", permanent: true },
      { source: "/hiring-kit/:path+", destination: "/hiring-kit", permanent: true },
      // The best-firms page was removed (owner, 10 Dec 2026): its old links go to the job board.
      { source: "/best-law-firms/:path*", destination: "/jobs", permanent: true },
      // Old site URLs for the three industry pages (with or without a trailing slash).
      { source: "/recruiting-for-legal-teams-and-law-firms", destination: "/industries/legal", permanent: true },
      { source: "/recruiting-for-finance-accounting-roles", destination: "/industries/finance", permanent: true },
      { source: "/recruiting-for-executive-leadership-roles", destination: "/industries/executives", permanent: true },
      // Removed pages (owner, 14 Dec 2026). `/jobs/:role/:city` has exactly two segments, so /jobs itself is not redirected.
      { source: "/employers", destination: "/find-candidates", permanent: true },
      { source: "/candidates", destination: "/jobs", permanent: true },
      { source: "/practice-areas", destination: "/industries/legal", permanent: true },
      { source: "/roles/:role", destination: "/industries/legal", permanent: true },
      { source: "/cities", destination: "/find-candidates", permanent: true },
      { source: "/locations/:path*", destination: "/find-candidates", permanent: true },
      { source: "/jobs/:role/:city", destination: "/jobs", permanent: true },
    ];
  },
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
