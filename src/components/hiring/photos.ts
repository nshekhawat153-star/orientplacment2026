import type { Industry, Side } from "@/data/hiring";

export type Photo = { src: string; alt: string; w: number; h: number };

/** One hero photo per guide, also used on the cards. Credits: public/images/hiring/CREDITS.md. */

export const GUIDE_PHOTO: Record<Side, Record<Industry, Photo>> = {
  post: {
    legal: { src: "/images/hiring/post-legal.jpg", alt: "Law reference books on a shelf, including Black's Law Dictionary", w: 1600, h: 1067 },
    finance: { src: "/images/hiring/post-finance.jpg", alt: "A U.S. individual tax return form with a phone calculator and a pen on a dark desk", w: 1600, h: 1037 },
    executive: { src: "/images/hiring/post-executive.jpg", alt: "An empty conference table and chairs in front of a tall window that looks over a city", w: 1600, h: 2000 },
  },
  hire: {
    legal: { src: "/images/hiring/hire-legal.jpg", alt: "Wooden library shelves full of books under reading lamps", w: 1600, h: 1067 },
    finance: { src: "/images/hiring/hire-finance.jpg", alt: "A calculator, a grid notebook with a pencil, and a small plant on a white desk", w: 1600, h: 1067 },
    executive: { src: "/images/hiring/hire-executive.jpg", alt: "A desk with a laptop in front of a window, and an empty office chair, in black and white", w: 1600, h: 1200 },
  },
};
