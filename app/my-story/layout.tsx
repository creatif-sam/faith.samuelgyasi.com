import type { Metadata } from "next";
import { headers } from "next/headers";
import { resolveLocale, pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const lang = resolveLocale((await headers()).get("x-locale"));
  const fr = lang === "fr";
  const title = fr ? "Mon Histoire" : "My Story";
  return {
    title,
    description: fr
      ? "De Mpohor, au Ghana, à Rabat, au Maroc : l'histoire de Samuel Kobina Gyasi, chapitre par chapitre, et ce qu'il fait aujourd'hui comme chargé de programme, ancien et mentor."
      : "From Mpohor, Ghana to Rabat, Morocco: the story of Samuel Kobina Gyasi, chapter by chapter, and what he does today as a program officer, elder and mentor.",
    openGraph: {
      title: `${title} — Samuel Kobina Gyasi`,
      description: fr
        ? "De Mpohor, au Ghana, à Rabat, au Maroc : une histoire de foi, d'apprentissage et de service, racontée chapitre par chapitre."
        : "From Mpohor, Ghana to Rabat, Morocco: a story of faith, learning and service, told chapter by chapter.",
      images: ["/my-story/my-story2.jpg"],
    },
    alternates: pageAlternates(lang, "/my-story"),
  };
}

export default function MyStoryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
