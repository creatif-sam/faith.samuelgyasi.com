import { ValuesSection } from "@/components/organisms/ValuesSection";
import { VisionSection } from "@/components/organisms/VisionSection";
import { WhatIDoSection } from "@/components/organisms/WhatIDoSection";
import { LatestBlogsSection } from "@/components/organisms/LatestBlogsSection";
import { TestimonialsSection } from "@/components/organisms/TestimonialsSection";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { HeroModern } from "@/components/hero/HeroModern";
import { DEFAULT_SLIDES, MAX_HERO_SLIDES, rowToSlide, type HeroSlide } from "@/components/hero/slides";
import { NextEventStrip, type NextEventCandidate } from "@/components/organisms/NextEventStrip";
import { withSlugs } from "@/app/upcoming/components/slug";
import { createAnonClient } from "@/lib/supabase/anon";

// Published events from yesterday onwards (or undated). The browser then picks
// the next one using its own date, so time zones don't matter here.
async function loadEventCandidates(): Promise<NextEventCandidate[]> {
  try {
    const since = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    const { data } = await createAnonClient()
      .from("upcoming_events")
      .select("id,title,date_text,event_date,location,format,needs_registration,flyer_url,created_at")
      .eq("published", true);
    // Links are worked out from all the events, so they match the Upcoming page.
    return withSlugs(data ?? []).filter((e) => !e.event_date || e.event_date >= since);
  } catch {
    return [];
  }
}

// The photos chosen in the dashboard, or the three original ones.
async function loadHeroSlides(): Promise<HeroSlide[]> {
  try {
    const { data } = await createAnonClient()
      .from("hero_slides")
      .select("image_url,alt_en,alt_fr,pos_x,pos_y")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(MAX_HERO_SLIDES);
    return data?.length ? data.map(rowToSlide) : DEFAULT_SLIDES;
  } catch {
    return DEFAULT_SLIDES;
  }
}

export default async function Home() {
  const [events, slides] = await Promise.all([loadEventCandidates(), loadHeroSlides()]);
  return (
    <>
      <HeroModern slides={slides} />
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
