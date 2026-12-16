// The forms on the Upcoming page: saves the request, then emails Samuel about it.
import { after, NextResponse, type NextRequest } from "next/server";
import { Resend } from "resend";
import { createClient } from "@/lib/supabase/server";
import { HONEYPOT_FIELD_NAME } from "@/lib/bot-protection";
import { SITE_URL } from "@/lib/seo";

const FROM = process.env.RESEND_FROM_EMAIL ?? "impact@samuelgyasi.com";
const ALERT_TO = process.env.ADMIN_ALERT_EMAIL ?? "impact@samuelgyasi.com";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID_RE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const RESERVE_TYPES = ["intervention", "masterclass", "session", "podcast"];

// Stops one sender flooding the forms. High enough for a whole church
// registering from the same wifi. Kept per server instance.
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 40;
const recent = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  if (recent.size > 1000) {
    for (const [k, times] of recent) if (now - times[times.length - 1] > WINDOW_MS) recent.delete(k);
  }
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...times, now]);
  return false;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Row = [label: string, value: string | null];

async function sendAlert(subject: string, rows: Row[], replyTo: string) {
  if (!process.env.RESEND_API_KEY) {
    console.error("[forms] RESEND_API_KEY is missing: no alert sent");
    return;
  }
  const filled = rows.filter((r): r is [string, string] => !!r[1]);
  const link = `${SITE_URL}/admin`;
  const tableRows = filled
    .map(([k, v]) =>
      `<tr><td style="padding:6px 18px 6px 0;color:#6a6058;vertical-align:top;white-space:nowrap">${k}</td>` +
      `<td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`)
    .join("");

  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: `Samuel Gyasi website <${FROM}>`,
    to: [ALERT_TO],
    replyTo,
    subject: subject.replace(/\s+/g, " ").slice(0, 180),
    text: `${filled.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nReply to this email to answer them.\nDashboard: ${link}`,
    html:
      `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1a1816;max-width:560px">` +
      `<h2 style="font-size:19px;margin:0 0 16px">${escapeHtml(subject)}</h2>` +
      `<table style="border-collapse:collapse;font-size:15px">${tableRows}</table>` +
      `<p style="margin:22px 0 0">Reply to this email to answer them, or ` +
      `<a href="${link}" style="color:#3d54e0">open the dashboard</a>.</p></div>`,
  });
  if (error) console.error("[forms] alert email failed:", error.message);
}

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    const json = await req.json();
    if (json && typeof json === "object") body = json;
  } catch { /* handled below: there's no email in it */ }

  const text = (key: string, max: number) => {
    const v = body[key];
    return (typeof v === "string" && v.trim().slice(0, max)) || null;
  };

  // Pretend success so the bot doesn't learn it was caught.
  if (text(HONEYPOT_FIELD_NAME, 10)) return NextResponse.json({ ok: true });

  const email = text("email", 254)?.toLowerCase() ?? "";
  if (!EMAIL_RE.test(email)) return fail("A valid email is required.", 400);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (tooMany(ip)) return fail("Too many requests. Try again later.", 429);

  const kind = body.kind;
  const name = text("name", 200);
  const message = text("message", 4000);
  const who = name ?? email;
  const db = await createClient();

  let error: { message: string } | null = null;
  let subject: string;
  let rows: Row[];

  if (kind === "reservation") {
    const type = text("type", 20) ?? "";
    if (!RESERVE_TYPES.includes(type)) return fail("Unknown type.", 400);
    ({ error } = await db.from("reservation_requests").insert({ type, name, email, message }));
    subject = `New ${type} request from ${who}`;
    rows = [["Type", type], ["Name", name], ["Email", email], ["Message", message]];
  } else if (kind === "notify") {
    ({ error } = await db.from("notify_requests").insert({ name, email, source: "upcoming" }));
    subject = `${who} wants to hear about new events`;
    rows = [["Name", name], ["Email", email]];
  } else if (kind === "attendance" || kind === "recording") {
    const eventId = text("event_id", 40) ?? "";
    if (!UUID_RE.test(eventId)) return fail("Unknown event.", 400);
    const { data: event } = await db
      .from("upcoming_events")
      .select("title,event_date")
      .eq("id", eventId)
      .eq("published", true)
      .maybeSingle();
    if (!event) return fail("Unknown event.", 404);
    const phone = text("phone", 60);
    ({ error } = await db.from("event_registrations").insert(
      kind === "attendance"
        ? { event_id: eventId, type: kind, name, email, phone, message }
        : { event_id: eventId, type: kind, name, email },
    ));
    subject = kind === "attendance"
      ? `${who} registered for ${event.title}`
      : `${who} asked for the recording of ${event.title}`;
    rows = [
      ["Event", event.title], ["Date", event.event_date], ["Name", name],
      ["Email", email], ["Phone", phone], ["Message", message],
    ];
  } else {
    return fail("Unknown form.", 400);
  }

  if (error) {
    console.error("[forms] could not save:", kind, error.message);
    return fail("Could not save your request.", 500);
  }

  // After the visitor has their answer: a mail problem must not fail the form.
  after(async () => {
    try {
      await sendAlert(subject, rows, email);
    } catch (e) {
      console.error("[forms] alert email failed:", e);
    }
  });
  return NextResponse.json({ ok: true });
}
