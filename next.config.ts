import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The page's address when it also covered adjustment screws.
  redirects: async () => [{ source: "/repair", destination: "/fingerings", permanent: true }],
  // Clerk's packages report how they are used unless told not to.
  env: { NEXT_PUBLIC_CLERK_TELEMETRY_DISABLED: "1" },
};

export default nextConfig;
