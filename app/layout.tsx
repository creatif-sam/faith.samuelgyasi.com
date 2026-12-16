import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { Playfair_Display, Ubuntu } from "next/font/google";
import "./globals.css";
import { SiteToaster } from "@/components/organisms/SiteToaster";
import { CookieBanner } from "@/components/organisms/CookieBanner";
import { Analytics } from "@/components/Analytics";
import { Providers } from "./providers";
import { NavWrapper } from "@/components/organisms/NavWrapper";
import { AnnouncementBar } from "@/components/organisms/AnnouncementBar";
import { AnnouncementPopup } from "@/components/organisms/AnnouncementPopup";
import { FeedbackWidget } from "@/components/organisms/FeedbackWidget";
import { resolveLocale, pageAlternates, SITE_URL } from "@/lib/seo";
import { getFilledResourceSections } from "@/lib/resourceSections";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
});

const ubuntu = Ubuntu({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = resolveLocale((await headers()).get("x-locale"));

  const fr = lang === "fr";
  const title = fr ? "Foi — Samuel Kobina Gyasi" : "Faith — Samuel Kobina Gyasi";
  const shareText = fr
    ? "Des réflexions bilingues sur la foi, les Écritures et le chemin sacré de la confiance en Dieu."
    : "Bilingual reflections on faith, scripture, and the sacred journey of trusting God.";

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: "%s | Samuel Kobina Gyasi",
    },
    description: fr
      ? "Un espace bilingue (FR/EN) de foi, d'Écritures et de conviction. Samuel Kobina Gyasi — ancré dans la Parole, marchant avec un but."
      : "A bilingual (EN/FR) space of faith, scripture, and sacred conviction. Samuel Kobina Gyasi — anchored in the Word, walking in purpose.",
    keywords: [
      "Samuel Gyasi faith",
      "Samuel Kobina Gyasi",
      "biblical faith",
      "Christian blog",
      "foi chrétienne",
      "Samuel Gyasi Ghana",
      "faith and scripture",
      "spiritual reflections",
      "theology blog bilingual",
      "Ghanaian Christian writer",
      "faith over fear",
      "foi et conviction",
    ],
    authors: [{ name: "Samuel Kobina Gyasi", url: SITE_URL }],
    creator: "Samuel Kobina Gyasi",
    publisher: "Samuel Kobina Gyasi",
    openGraph: {
      type: "profile",
      locale: lang === "fr" ? "fr_FR" : "en_US",
      url: `${SITE_URL}/${lang}`,
      siteName: fr ? "Samuel Kobina Gyasi — Foi" : "Samuel Kobina Gyasi — Faith",
      title,
      description: shareText,
      images: [
        {
          url: "/photo-hero.png",
          width: 1200,
          height: 630,
          alt: "Samuel Kobina Gyasi",
        },
      ],
      firstName: "Samuel",
      lastName: "Gyasi",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: shareText,
      images: ["/photo-hero.png"],
      creator: "@samuel_gsi",
    },
    icons: {
      icon: [
        { url: "/icon.svg", type: "image/svg+xml" },
        { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      ],
      apple: "/apple-touch-icon.png",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: pageAlternates(lang, ""),
  };
}

const personJsonLd = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: "Samuel Kobina Gyasi",
  alternateName: ["Samuel Gyasi", "Samuel K. Gyasi"],
  url: SITE_URL,
  image: `${SITE_URL}/photo-hero.png`,
  jobTitle: "Scholar · Leader · Speaker",
  description:
    "Samuel Kobina Gyasi is a scholar, leader, and speaker rooted in faith, dedicated to transformative leadership and community impact.",
  nationality: { "@type": "Country", name: "Ghana" },
  sameAs: [
    "https://www.linkedin.com/in/samuel-k-gyasi/",
    "https://web.facebook.com/samuel.kobinagyasi/",
    "https://www.instagram.com/samuel_gsi",
    "https://www.tiktok.com/@samuel..gyasi",
  ],
  knowsAbout: [
    "Faith",
    "Leadership",
    "Collective Intelligence",
    "Transformation",
    "Intellectuality",
    "Community Development",
  ],
};

const websiteJsonLd = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: "Faith — Samuel Kobina Gyasi",
  description:
    "A bilingual (EN/FR) space of faith, scripture, and sacred conviction.",
  publisher: { "@id": `${SITE_URL}/#person` },
  inLanguage: ["en", "fr"],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [personJsonLd, websiteJsonLd],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lang = resolveLocale((await headers()).get("x-locale"));
  // Cheap hint (no network call) so the header can reserve space for the
  // account button instead of flashing "Sign in" for signed-in visitors.
  const signedInHint = (await cookies()).getAll().some((c) => /^sb-.+-auth-token(\.\d+)?$/.test(c.name));

  const sections = await getFilledResourceSections();

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${playfair.variable} ${ubuntu.variable}`}
      >
        <Providers initialLang={lang}>
          <Analytics />
          <AnnouncementBar />
          <NavWrapper signedInHint={signedInHint} sections={sections} />
          {children}
          <FeedbackWidget />
          <CookieBanner />
          <AnnouncementPopup />
          <SiteToaster />
        </Providers>
      </body>
    </html>
  );
}


