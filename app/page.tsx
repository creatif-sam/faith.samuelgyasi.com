import { ValuesSection } from "@/components/organisms/ValuesSection";
import { VisionSection } from "@/components/organisms/VisionSection";
import { WhatIDoSection } from "@/components/organisms/WhatIDoSection";
import { LatestBlogsSection } from "@/components/organisms/LatestBlogsSection";
import { TestimonialsSection } from "@/components/organisms/TestimonialsSection";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { HeroModern } from "@/components/hero/HeroModern";
import { NextEventStrip, type NextEventCandidate } from "@/components/organisms/NextEventStrip";
import { createAnonClient } from "@/lib/supabase/anon";

// Published events from yesterday onwards (or undated). The browser then picks
// the next one using its own date, so time zones don't matter here.
async function loadEventCandidates(): Promise<NextEventCandidate[]> {
  try {
    const since = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    const { data } = await createAnonClient()
      .from("upcoming_events")
      .select("id,title,date_text,event_date,location,format,needs_registration,flyer_url")
      .eq("published", true)
      .or(`event_date.is.null,event_date.gte.${since}`)
      .limit(20);
    return (data as NextEventCandidate[]) ?? [];
  } catch {
    return [];
  }
}

export default async function Home() {
  const events = await loadEventCandidates();
  return (
    <>
      <HeroModern />
      <NextEventStrip events={events} />
      <ValuesSection />
      <VisionSection />
      <WhatIDoSection />
      <LatestBlogsSection />
      <TestimonialsSection />
      <SiteFooter />
    </>
  );
}
