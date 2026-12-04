// Server-only helpers for admin API routes. Never import this from client code:
// the service-role key bypasses every row-level security rule.
import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { createClient as createSessionClient } from "@/lib/supabase/server";

/** Client with full database rights, or null when SUPABASE_SERVICE_ROLE_KEY is not set. */
export function createServiceClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/**
 * Checks that the request comes from a signed-in admin (profiles.role = 'admin').
 * Returns the session client on success, or the HTTP status to answer with.
 */
export async function requireAdmin(): Promise<
  { ok: true; supabase: SupabaseClient; userId: string } | { ok: false; status: 401 | 403; error: string }
> {
  const supabase = await createSessionClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, status: 401, error: "Unauthorized" };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") return { ok: false, status: 403, error: "Forbidden" };
  return { ok: true, supabase, userId: user.id };
}
