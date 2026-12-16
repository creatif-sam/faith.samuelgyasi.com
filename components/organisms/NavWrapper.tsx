"use client";

import { usePathname } from "next/navigation";
import type { ResourceSection } from "@/lib/resourceSections";
import { Navbar } from "./Navbar";

/** Renders the global Navbar on every route except /admin and /dashboard */
export function NavWrapper({ signedInHint = false, sections }: { signedInHint?: boolean; sections: ResourceSection[] }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) return null;
  return <Navbar signedInHint={signedInHint} sections={sections} />;
}
