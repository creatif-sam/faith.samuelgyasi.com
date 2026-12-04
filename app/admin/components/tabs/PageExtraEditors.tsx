"use client";
// Loads the single row behind the optional extra section on the Credo and
// My Story pages, then shows its editor. Each page shows that section only
// when the row exists.
import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { createClient } from "@/lib/supabase/client";
import type { CredoContent, MyStoryContent } from "../types";
import CredoEditorTab from "./CredoEditorTab";
import MyStoryEditorTab from "./MyStoryEditorTab";

type Db = ReturnType<typeof createClient>;

function useSingleRow<T extends { id: string }>(db: SupabaseClient, table: string) {
  const [row, setRow] = useState<T | null | undefined>(undefined);
  const reload = useCallback(async () => {
    // The newest row, the same one the public page shows.
    const { data, error } = await db.from(table).select("*").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error) console.warn(`Could not load ${table}:`, error.message);
    setRow((data as T | null) ?? null);
  }, [db, table]);
  useEffect(() => {
    void reload();
  }, [reload]);
  return { row, reload };
}

const loading = <p className="font-poppins text-[13px] text-white/40">Loading…</p>;

export function CredoExtraEditor({ db }: { db: SupabaseClient }) {
  const { row, reload } = useSingleRow<CredoContent>(db, "credo_content");
  if (row === undefined) return loading;
  return <CredoEditorTab key={row?.id ?? "new"} content={row} onSave={reload} db={db as unknown as Db} />;
}

export function MyStoryExtraEditor({ db }: { db: SupabaseClient }) {
  const { row, reload } = useSingleRow<MyStoryContent>(db, "my_story");
  if (row === undefined) return loading;
  return <MyStoryEditorTab key={row?.id ?? "new"} story={row} onSave={reload} db={db as unknown as Db} />;
}
