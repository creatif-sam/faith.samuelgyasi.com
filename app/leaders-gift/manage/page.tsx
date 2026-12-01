import type { Metadata } from "next";
import ManageClient from "./ManageClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manage Leaders' Gift Exchange",
  robots: { index: false, follow: false },
};

export default function LeadersGiftManagePage() {
  return <ManageClient />;
}
