import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Website API needs no key, only the host. Fall back to ORION_RESUME_API_URL so one variable is enough.
  // Only the host is exposed to the browser; ORION_RESUME_API_KEY is never referenced here.
  env: {
    NEXT_PUBLIC_ORION_API_URL: process.env.NEXT_PUBLIC_ORION_API_URL || process.env.ORION_RESUME_API_URL || "",
  },
  /* config options here */
  cacheComponents: true,
  // The four hub pages were removed (owner, 16 Dec 2026): /resources is the only hub. Every old hub URL, and every legacy URL that used to
  // land on a hub, goes to /resources in ONE hop (no chains). The 12 industry guides (legal, finance, executive under each prefix) stay as pages.
  // The finance guides used to live at `/accounting-finance` (renamed to `/finance`, 26 Dec 2026, feature 38). They go to `/finance` with a permanent redirect; Next keeps the query string.
  // `:path+` needs at least one segment, so the bare hub paths have their own rules; the lookahead leaves the three guides alone.
  async redirects() {
    return [
      { source: "/where-to-post-a-job", destination: "/resources", permanent: true },
      { source: "/where-to-hire-from", destination: "/resources", permanent: true },
      { source: "/salaries", destination: "/resources", permanent: true },
      { source: "/hiring-kit", destination: "/resources", permanent: true },
      { source: "/where-to-post-a-job/accounting-finance", destination: "/where-to-post-a-job/finance", permanent: true },
      { source: "/where-to-hire-from/accounting-finance", destination: "/where-to-hire-from/finance", permanent: true },
      { source: "/salaries/accounting-finance", destination: "/salaries/finance", permanent: true },
      { source: "/hiring-kit/accounting-finance", destination: "/hiring-kit/finance", permanent: true },
      { source: "/where-to-post-a-job/:path((?!(?:legal|finance|executive)$).+)", destination: "/resources", permanent: true },
      { source: "/where-to-hire-from/:path((?!(?:legal|finance|executive)$).+)", destination: "/resources", permanent: true },
      { source: "/salaries/:path((?!(?:legal|finance|executive)$).+)", destination: "/resources", permanent: true },
      { source: "/hiring-kit/:path((?!(?:legal|finance|executive)$).+)", destination: "/resources", permanent: true },
      // Older per-city URLs (before the national guides) also end at /resources. `:path*` matches the bare path too.
      { source: "/where-to-post/:path*", destination: "/resources", permanent: true },
      { source: "/where-to-hire/:path*", destination: "/resources", permanent: true },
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
