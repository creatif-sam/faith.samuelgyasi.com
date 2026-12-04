"use client";
// Requests sent from the Upcoming page: "Reserve a spot" (people asking to
// book Samuel) and "Notify me" sign-ups. Loads its own data.
import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Check, Mail, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { TW } from "../constants";

interface Reservation {
  id: string;
  type: string;
  name: string | null;
  email: string;
  message: string | null;
  handled: boolean;
  created_at: string;
}

interface NotifyRequest {
  id: string;
  name: string | null;
  email: string;
  source: string;
  created_at: string;
}

const when = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function RequestsTab({ db, ask }: {
  db: SupabaseClient;
  ask: (msg: string, fn: () => Promise<void>) => void;
}) {
  const [view, setView] = useState<"reservations" | "notify">("reservations");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [notify, setNotify] = useState<NotifyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  const load = useCallback(async () => {
    const [r, n] = await Promise.all([
      db.from("reservation_requests").select("*").order("created_at", { ascending: false }),
      db.from("notify_requests").select("*").order("created_at", { ascending: false }),
    ]);
    // PGRST205: the table doesn't exist yet (the SQL hasn't been run).
    setMissing([r.error, n.error].some((e) => e?.code === "PGRST205"));
    if (r.error && r.error.code !== "PGRST205") toast.error("Could not load reservation requests");
    if (n.error && n.error.code !== "PGRST205") toast.error("Could not load notify sign-ups");
    setReservations((r.data as Reservation[]) ?? []);
    setNotify((n.data as NotifyRequest[]) ?? []);
    setLoading(false);
  }, [db]);

  useEffect(() => { void load(); }, [load]);

  const setHandled = async (id: string, handled: boolean) => {
    const { error } = await db.from("reservation_requests").update({ handled }).eq("id", id);
    if (error) { toast.error("Update failed"); return; }
    setReservations((prev) => prev.map((x) => (x.id === id ? { ...x, handled } : x)));
  };

  const remove = (table: "reservation_requests" | "notify_requests", id: string, label: string) =>
    ask(`Delete the request from ${label}?`, async () => {
      const { error } = await db.from(table).delete().eq("id", id);
      if (error) { toast.error("Delete failed"); return; }
      if (table === "reservation_requests") setReservations((p) => p.filter((x) => x.id !== id));
      else setNotify((p) => p.filter((x) => x.id !== id));
      toast.success("Deleted");
    });

  const open = reservations.filter((r) => !r.handled).length;

  return (
    <>
      <div className="flex flex-wrap justify-between items-start gap-3 mb-6 pb-7 border-b border-white/[.05]">
        <div>
          <div className={TW.pgTitle}>Requests</div>
          <p className={TW.pgSub}>
            From the Upcoming page · {reservations.length} reservation{reservations.length !== 1 ? "s" : ""}
            {open > 0 ? ` (${open} to answer)` : ""} · {notify.length} notify sign-up{notify.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setView("reservations")} className={cn(TW.btn, TW.sm, view === "reservations" ? TW.gold : TW.ghost)}>
          Reserve a spot ({reservations.length})
        </button>
        <button onClick={() => setView("notify")} className={cn(TW.btn, TW.sm, view === "notify" ? TW.gold : TW.ghost)}>
          Notify me ({notify.length})
        </button>
      </div>

      {loading ? (
        <p className={TW.empty}>Loading…</p>
      ) : missing ? (
        <p className={TW.empty}>
          These tables aren&apos;t in the database yet. Run supabase/migrations/20261204_fix_forms_and_page_rows.sql in the Supabase SQL editor.
        </p>
      ) : view === "reservations" ? (
        reservations.length === 0 ? <p className={TW.empty}>No reservation requests yet.</p> : (
          <div className={TW.tWrap}>
            <table className="w-full border-collapse">
              <thead><tr>
                <th className={TW.th}>Type</th><th className={TW.th}>Name</th><th className={TW.th}>Email</th>
                <th className={TW.th}>Message</th><th className={TW.th}>Received</th><th className={TW.th}>Status</th><th className={TW.th}></th>
              </tr></thead>
              <tbody>
                {reservations.map((r) => (
                  <tr key={r.id} className={cn("hover:[&>td]:bg-[rgba(84,108,250,.04)]", r.handled && "opacity-60")}>
                    <td className={TW.td}><span className={cn(TW.badge, TW.bNew, "capitalize")}>{r.type}</span></td>
                    <td className={TW.td} style={{ color: "#f0ece4", fontWeight: 500 }}>{r.name ?? "—"}</td>
                    <td className={TW.td} style={{ fontSize: 12 }}>{r.email}</td>
                    <td className={TW.td} style={{ fontSize: 12, maxWidth: 320, whiteSpace: "pre-wrap" }}>{r.message ?? "—"}</td>
                    <td className={TW.td} style={{ fontSize: 12, whiteSpace: "nowrap" }}>{when(r.created_at)}</td>
                    <td className={TW.td}>
                      <span className={cn(TW.badge, r.handled ? TW.bDft : TW.bOpen)}>{r.handled ? "Answered" : "To answer"}</span>
                    </td>
                    <td className={TW.td}>
                      <div className="flex gap-1.5 justify-end">
                        <a className={cn(TW.btn, TW.ghost, TW.sm)} title="Reply by email"
                          href={`mailto:${r.email}?subject=${encodeURIComponent(`Your ${r.type} request`)}`}>
                          <Mail size={11} />
                        </a>
                        <button className={cn(TW.btn, TW.ghost, TW.sm)} title={r.handled ? "Mark as to answer" : "Mark as answered"}
                          onClick={() => setHandled(r.id, !r.handled)}>
                          {r.handled ? <RotateCcw size={11} /> : <Check size={11} />}
                        </button>
                        <button className={cn(TW.btn, TW.danger, TW.sm)} title="Delete"
                          onClick={() => remove("reservation_requests", r.id, r.name ?? r.email)}>
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : notify.length === 0 ? <p className={TW.empty}>No notify sign-ups yet.</p> : (
        <div className={TW.tWrap}>
          <table className="w-full border-collapse">
            <thead><tr>
              <th className={TW.th}>Email</th><th className={TW.th}>Name</th><th className={TW.th}>Signed up</th><th className={TW.th}></th>
            </tr></thead>
            <tbody>
              {notify.map((n) => (
                <tr key={n.id} className="hover:[&>td]:bg-[rgba(84,108,250,.04)]">
                  <td className={TW.td} style={{ color: "#f0ece4" }}>{n.email}</td>
                  <td className={TW.td}>{n.name ?? "—"}</td>
                  <td className={TW.td} style={{ fontSize: 12 }}>{when(n.created_at)}</td>
                  <td className={TW.td}>
                    <div className="flex justify-end">
                      <button className={cn(TW.btn, TW.danger, TW.sm)} title="Delete"
                        onClick={() => remove("notify_requests", n.id, n.email)}>
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
