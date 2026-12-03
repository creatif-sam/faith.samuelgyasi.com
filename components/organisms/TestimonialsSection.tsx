import { headers } from "next/headers";
import { createAnonClient } from "@/lib/supabase/anon";
import { resolveLocale } from "@/lib/seo";
import { TestimonialSubmitForm } from "./TestimonialSubmitForm";
import { StarRating } from "@/components/atoms/StarRating";

interface Testimonial {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  avatar_url: string | null;
  quote: string;
  rating: number;
}

async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const supabase = createAnonClient();
    const { data } = await supabase
      .from("testimonials")
      .select("id,name,role,company,avatar_url,quote,rating")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(12);
    return data ?? [];
  } catch {
    return [];
  }
}

const copy = {
  en: {
    label: "Testimonials",
    headline: <>Words from <em>Those Who Know</em></>,
    sub: "Voices of those who have walked alongside, been mentored by, or collaborated with Samuel.",
  },
  fr: {
    label: "Témoignages",
    headline: <>La parole de <em>ceux qui le connaissent</em></>,
    sub: "Les voix de celles et ceux qui ont marché aux côtés de Samuel, ont été accompagnés par lui ou ont travaillé avec lui.",
  },
};

export async function TestimonialsSection() {
  const testimonials = await getTestimonials();
  // Nothing to show yet: leave the section out rather than show an empty
  // heading. The Testimonials page still invites people to share one.
  if (testimonials.length === 0) return null;

  const t = copy[resolveLocale((await headers()).get("x-locale"))];

  return (
    <section id="testimonials" className="ts-section">
      <div className="ts-inner">
        <div className="ts-header">
          <div className="ts-label">
            <span className="ts-label-line" />
            {t.label}
          </div>
          <h2 className="ts-headline">
            {t.headline}
          </h2>
          <p className="ts-sub">
            {t.sub}
          </p>
        </div>

        <div className="ts-grid">
          {testimonials.map((t, idx) => (
            <div
              key={t.id}
              className={`ts-card ${idx === 0 ? "ts-card--featured" : ""}`}
            >
              <StarRating rating={t.rating} size={14} gap={3} className="ts-stars" />
              <blockquote className="ts-quote">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <div className="ts-author">
                {t.avatar_url ? (
                  <img
                    src={t.avatar_url}
                    alt={t.name}
                    className="ts-avatar"
                    loading="lazy"
                  />
                ) : (
                  <div className="ts-avatar-initials">
                    {t.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                )}
                <div className="ts-author-info">
                  <div className="ts-author-name">{t.name}</div>
                  {(t.role || t.company) && (
                    <div className="ts-author-role">
                      {[t.role, t.company].filter(Boolean).join(" · ")}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <TestimonialSubmitForm />
      </div>
    </section>
  );
}
