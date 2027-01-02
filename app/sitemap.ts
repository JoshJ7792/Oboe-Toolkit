import type { MetadataRoute } from "next";
import { excerptSummaries } from "@/lib/data";
import { policiesReady } from "@/lib/legal";
import { SITE_URL } from "@/lib/site";
import { teachers } from "@/lib/teachers";

const PAGES = ["/", "/excerpts", "/repertoire", "/scores", "/auditions", "/auditions/mock", "/calendar", "/festivals", "/festivals/teachers", "/fingerings"];

/** The pages search engines should find. Lessons and the privacy page join once they are public. */
export default function sitemap(): MetadataRoute.Sitemap {
  const open = teachers.filter((t) => !t.draft);
  return [
    ...PAGES,
    ...excerptSummaries.map(({ id }) => `/excerpts/${id}`),
    ...(open.length ? ["/lessons", ...open.map(({ id }) => `/lessons/${id}`)] : []),
    ...(policiesReady ? ["/privacy", "/terms"] : []),
  ].map((path) => ({ url: SITE_URL + path }));
}
