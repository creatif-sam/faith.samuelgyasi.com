import type { Metadata } from "next";
import DrawClient from "./DrawClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leaders' Gift Exchange",
  description: "Type your name and pick a gift box to secretly draw the leader you'll give a gift to.",
  robots: { index: false, follow: false },
};

export default function LeadersGiftPage() {
  return <DrawClient />;
}
