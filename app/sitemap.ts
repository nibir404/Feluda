import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/review", "/attack", "/how-it-works", "/pricing", "/docs", "/changelog", "/roadmap", "/about", "/feluda-1-0"];
  return [
    ...pages.map((p) => ({ url: site.url + p, lastModified: new Date("2026-10-10"), priority: p === "" ? 1 : 0.8 })),
  ];
}
