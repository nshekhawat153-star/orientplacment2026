import type { Metadata } from "next";
import { SITE_URL, type Industry, type Side } from "@/data/hiring";
import { GUIDE_PHOTO } from "./photos";

type M = { title: string; description: string; path: string };

/** Absolute canonical and OG/Twitter URLs. The image is the page's own hero photo. */
export function hiringMetadata(m: M, side: Side, industry: Industry): Metadata {
  const photo = GUIDE_PHOTO[side][industry];
  const url = `${SITE_URL}${m.path}`;
  const image = `${SITE_URL}${photo.src}`;
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: url },
    openGraph: { title: m.title, description: m.description, url, type: "website", images: [{ url: image, width: photo.w, height: photo.h, alt: photo.alt }] },
    twitter: { card: "summary_large_image", title: m.title, description: m.description, images: [image] },
  };
}
