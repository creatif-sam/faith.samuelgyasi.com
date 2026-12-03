import { ValuesSection } from "@/components/organisms/ValuesSection";
import { VisionSection } from "@/components/organisms/VisionSection";
import { WhatIDoSection } from "@/components/organisms/WhatIDoSection";
import { LatestBlogsSection } from "@/components/organisms/LatestBlogsSection";
import { TestimonialsSection } from "@/components/organisms/TestimonialsSection";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { HeroModern } from "@/components/hero/HeroModern";

export default function Home() {
  return (
    <>
      <HeroModern />
      <ValuesSection />
      <VisionSection />
      <WhatIDoSection />
      <LatestBlogsSection />
      <TestimonialsSection />
      <SiteFooter />
    </>
  );
}

