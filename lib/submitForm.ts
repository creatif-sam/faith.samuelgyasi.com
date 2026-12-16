import { HONEYPOT_FIELD_NAME } from "./bot-protection";

export type FormKind = "reservation" | "notify" | "attendance" | "recording";

/** Sends a form on the Upcoming page to the server, which saves it and emails Samuel. */
export async function submitForm(
  kind: FormKind,
  fields: Record<string, string | null>,
  trap: string | undefined,
): Promise<boolean> {
  try {
    const res = await fetch("/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, ...fields, [HONEYPOT_FIELD_NAME]: trap ?? "" }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
