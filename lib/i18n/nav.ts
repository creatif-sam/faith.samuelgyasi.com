// lib/i18n/nav.ts — Navbar bilingual labels
import type { Lang } from "./types";

export const navTranslations = {
  blog:      { en: "Blog",      fr: "Blog"       },
  analyzer:  { en: "Analyzer",  fr: "Analyseur"  },
  story:     { en: "My Story",     fr: "Mon Histoire"   },
  resources: { en: "Resources", fr: "Ressources" },
  credo:     { en: "Credo",     fr: "Credo"      },
  upcoming:  { en: "Upcoming",  fr: "À Venir"    },
  langLabel: { en: "Français",  fr: "English"    },
  openMenu:  { en: "Open menu", fr: "Ouvrir le menu" },
  closeMenu: { en: "Close menu",fr: "Fermer le menu" },
  resourcesMenu: { en: "Resources pages", fr: "Pages des ressources" },
  ebooks:      { en: "eBooks",           fr: "Livres numériques" },
  ebooksHint:  { en: "Books and essays I have written", fr: "Livres et essais que j'ai écrits" },
  reviews:     { en: "Book Reviews",     fr: "Critiques de livres" },
  reviewsHint: { en: "Books that shaped my thinking", fr: "Les livres qui ont façonné ma pensée" },
  audio:       { en: "Audio Library",    fr: "Bibliothèque audio" },
  audioHint:   { en: "Teachings and sermons to listen to", fr: "Enseignements et prédications à écouter" },
  visual:      { en: "Visual Library",   fr: "Bibliothèque visuelle" },
  visualHint:  { en: "Videos, talks and photo galleries", fr: "Vidéos, conférences et galeries photo" },
  trainings:     { en: "Trainings",        fr: "Formations" },
  trainingsHint: { en: "Courses to grow in faith and leadership", fr: "Des parcours pour grandir dans la foi et le leadership" },
} satisfies Record<string, Record<Lang, string>>;
