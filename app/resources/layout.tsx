import type { Metadata } from "next";
import { headers } from "next/headers";
import { resolveLocale, pageAlternates, SITE_URL } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const lang = resolveLocale((await headers()).get("x-locale"));
  const fr = lang === "fr";
  const description = fr
    ? "Livres, enseignements, messages et formations partagés par Samuel Kobina Gyasi pour fortifier la foi, approfondir l'étude des Écritures et nourrir la croissance spirituelle."
    : "Books, teachings, talks and courses shared by Samuel Kobina Gyasi to strengthen faith, deepen Scripture study and nurture spiritual growth.";
  const title = fr ? "Ressources" : "Resources";
  const image = { url: `${SITE_URL}/api/og/resources?lang=${lang}`, width: 1200, height: 630, alt: title };
  return {
    title: { default: title, template: "%s | Samuel Kobina Gyasi" },
    description,
    openGraph: { title: `${title} — Samuel Kobina Gyasi`, description, images: [image] },
    twitter: { card: "summary_large_image", title: `${title} — Samuel Kobina Gyasi`, description, images: [image] },
    alternates: pageAlternates(lang, "/resources"),
  };
}

export default function ResourcesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
