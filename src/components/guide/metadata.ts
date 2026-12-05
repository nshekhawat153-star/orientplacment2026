import type { Metadata } from "next";
import type { GuideMeta } from "./types";
import { SITE } from "./types";

/** No metadataBase exists, so every URL here is absolute. */
export function guideMetadata(m: GuideMeta): Metadata {
  const url = `${SITE}${m.path}`;
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: url },
    openGraph: {
      title: m.title,
      description: m.description,
      url,
      type: "website",
      images: [{ url: m.ogImage.file, width: m.ogImage.width, height: m.ogImage.height, alt: m.ogImage.alt }],
    },
    twitter: { card: "summary_large_image", title: m.title, description: m.description, images: [m.ogImage.file] },
  };
}
