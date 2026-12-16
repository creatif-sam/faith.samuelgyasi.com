/** A photo in the homepage hero. `pos` (CSS object-position) keeps Samuel in frame when the screen crops the photo. */
export interface HeroSlide {
  src: string;
  pos: string;
  alt: { en: string; fr: string };
}

/** A row of the `hero_slides` table, edited in the dashboard (Site pages → Hero Photos). */
export interface HeroSlideRow {
  id: string;
  image_url: string;
  alt_en: string | null;
  alt_fr: string | null;
  pos_x: number;
  pos_y: number;
  sort_order: number;
  published: boolean;
  created_at: string;
}

/** More than this and the progress bars get too small to tap on a phone. */
export const MAX_HERO_SLIDES = 8;

/** Used when the table can't be read or has no visible photo, so the hero is never empty. */
export const DEFAULT_SLIDES: HeroSlide[] = [
  {
    src: "/hero-image-1.jpg", pos: "57% 40%",
    alt: { en: "Samuel preaching to a full church", fr: "Samuel prêchant devant une église pleine" },
  },
  {
    src: "/hero-image-2.jpg", pos: "52% 30%",
    alt: { en: "Samuel on stage with two men, mid-message", fr: "Samuel sur l'estrade avec deux hommes, en plein message" },
  },
  {
    src: "/hero-image-3.jpg", pos: "24% 40%",
    alt: { en: "Samuel speaking to the congregation from the pulpit", fr: "Samuel s'adressant à l'assemblée depuis la chaire" },
  },
];

export function rowToSlide(r: Pick<HeroSlideRow, "image_url" | "alt_en" | "alt_fr" | "pos_x" | "pos_y">): HeroSlide {
  return {
    src: r.image_url,
    pos: `${r.pos_x}% ${r.pos_y}%`,
    alt: {
      en: r.alt_en || "Samuel in ministry",
      fr: r.alt_fr || r.alt_en || "Samuel dans le ministère",
    },
  };
}
