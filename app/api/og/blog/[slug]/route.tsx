// Link preview image for a journal post that has no cover image, so a shared
// post still shows a branded card with its title on WhatsApp, Facebook, X.
// Lives under /api so the locale proxy leaves the URL alone (no redirect).
import { ImageResponse } from "next/og";
import { createClient } from "@/lib/supabase/server";
import { getCategoryLabel } from "@/app/blog/blogHelpers";

const BLUE = "#546cfa";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lang = new URL(request.url).searchParams.get("lang") === "fr" ? "fr" : "en";

  const supabase = await createClient();
  const { data: post } = await supabase
    .from("blog_posts")
    .select("title,title_fr,category,read_time_minutes")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  const title = post ? (lang === "fr" && post.title_fr ? post.title_fr : post.title) : lang === "fr" ? "Journal de Foi" : "Faith Journal";
  const category = post ? getCategoryLabel(post.category, lang) : "";
  const fontSize = title.length > 90 ? 46 : title.length > 60 ? 54 : 64;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "linear-gradient(135deg, #080807 0%, #121634 60%, #080807 100%)",
          color: "#f0ece4",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -120,
            width: 520,
            height: 520,
            borderRadius: 520,
            background: "radial-gradient(circle, rgba(84,108,250,.35) 0%, rgba(84,108,250,0) 70%)",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 48, height: 3, background: BLUE }} />
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: "#8c9cff" }}>
            {`${lang === "fr" ? "Journal de Foi" : "Faith Journal"}${category ? `  ·  ${category}` : ""}`}
          </div>
        </div>
        <div style={{ display: "flex", fontSize, lineHeight: 1.15, fontWeight: 700, maxWidth: 1000 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24, color: "#a9a294" }}>
          <div style={{ display: "flex" }}>Samuel Kobina Gyasi</div>
          {post ? (
            <div style={{ display: "flex" }}>
              {`${post.read_time_minutes} ${lang === "fr" ? "min de lecture" : "min read"}`}
            </div>
          ) : null}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
