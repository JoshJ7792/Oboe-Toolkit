import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// The tapping pages are a tool for us, and nothing links to them.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/timing/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
