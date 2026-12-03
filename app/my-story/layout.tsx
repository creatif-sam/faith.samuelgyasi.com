import type { Metadata } from "next";
import { headers } from "next/headers";
import { resolveLocale, pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const lang = resolveLocale((await headers()).get("x-locale"));
  return {
    title: "My Story",
    description:
      "From Mpohor, Ghana to Rabat, Morocco: the story of Samuel Kobina Gyasi, chapter by chapter, and what he does today as a program officer, elder and mentor.",
    openGraph: {
      title: "My Story — Samuel Kobina Gyasi",
      description:
        "From Mpohor, Ghana to Rabat, Morocco: a story of faith, learning and service, told chapter by chapter.",
      images: ["/my-story/my-story2.jpg"],
    },
    alternates: pageAlternates(lang, "/my-story"),
  };
}

export default function MyStoryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
