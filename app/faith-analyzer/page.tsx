import type { Metadata } from "next";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { resolveLocale, pageAlternates } from "@/lib/seo";
import AnalyzerListClient, { type AnalyzerTest } from "./AnalyzerListClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = resolveLocale((await headers()).get("x-locale"));
  const title = lang === "fr" ? "Analyseur de foi" : "Faith Analyzer";
  const description =
    lang === "fr"
      ? "De courts temps de réflexion, ancrés dans les Écritures, pour voir où vous en êtes et où grandir."
      : "Short, Scripture-based check-ins to help you see where you stand and where to grow.";
  return {
    title,
    description,
    openGraph: { title: `${title} — Samuel Kobina Gyasi`, description },
    alternates: pageAlternates(lang, "/faith-analyzer"),
  };
}

type Row = Omit<AnalyzerTest, "question_count"> & { faith_test_questions: { count: number }[] | null };

export default async function AnalyzerPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("faith_tests")
    .select(
      "id,name_en,name_fr,slug,test_type,description_en,description_fr,total_takes,sort_order,faith_test_questions(count)"
    )
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  const tests: AnalyzerTest[] = ((data ?? []) as Row[]).map(({ faith_test_questions, ...t }) => ({
    ...t,
    question_count: faith_test_questions?.[0]?.count ?? 0,
  }));

  return <AnalyzerListClient tests={tests} />;
}
