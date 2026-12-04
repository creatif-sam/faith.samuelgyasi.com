import { createAnonClient } from "@/lib/supabase/anon";
import { SITE_URL } from "@/lib/seo";
import MyStoryClient, { type StoryExtra } from "./MyStoryClient";

// Optional extra section written from the admin dashboard (the "my_story" table).
async function loadExtra(): Promise<StoryExtra | null> {
  try {
    const { data } = await createAnonClient()
      .from("my_story")
      .select("title_en,title_fr,content_en,content_fr,images")
      // The newest row, the same one the admin editor opens. Asking for a single
      // row without a limit failed outright whenever the table held two.
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return (data as StoryExtra | null) ?? null;
  } catch {
    return null;
  }
}

// Structured data for search engines. It adds detail to the site-wide Person
// (same @id as in the root layout) rather than describing a second person.
const profileJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${SITE_URL}/my-story`,
  name: "My Story — Samuel Kobina Gyasi",
  mainEntity: {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: "Samuel Kobina Gyasi",
    birthDate: "1999-06-22",
    birthPlace: { "@type": "Place", name: "Mpohor, Western Region, Ghana" },
    image: `${SITE_URL}/my-story/my-story2.jpg`,
    jobTitle: "Junior Program Officer",
    worksFor: {
      "@type": "CollegeOrUniversity",
      name: "Université Mohammed VI Polytechnique (UM6P), School of Collective Intelligence",
    },
    alumniOf: [
      { "@type": "EducationalOrganization", name: "Saint John's School, Sekondi-Takoradi" },
      { "@type": "CollegeOrUniversity", name: "SUP Management, Fès" },
      { "@type": "CollegeOrUniversity", name: "Université Mohammed VI Polytechnique (UM6P)" },
    ],
    memberOf: {
      "@type": "Organization",
      name: "Église Évangélique au Maroc, Rabat",
    },
  },
};

export default async function MyStoryPage() {
  const extra = await loadExtra();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileJsonLd) }}
      />
      <MyStoryClient extra={extra} />
    </>
  );
}
