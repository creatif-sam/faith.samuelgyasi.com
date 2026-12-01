import type { Metadata } from "next";
import DrawClient from "./DrawClient";

export const dynamic = "force-dynamic";

const TITLE = "🎁 Échange de cadeaux de Noël des leaders";
const DESCRIPTION =
  "Tapez votre prénom, choisissez une boîte cadeau et découvrez en secret le leader à qui vous offrirez un cadeau.";

// Its own link preview (WhatsApp, Facebook…) instead of the site's default
// personal card. The image comes from ./opengraph-image.tsx.
export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    url: "/leaders-gift",
    siteName: "Noël des leaders",
    locale: "fr_FR",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function LeadersGiftPage() {
  return <DrawClient />;
}
