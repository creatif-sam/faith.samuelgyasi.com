import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/admin";

// 1×1 transparent GIF
const PIXEL = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  "base64"
);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // The person opening the email isn't signed in, so the update has to go
  // through the server's own key; it only ever stamps the first open of one log.
  const db = UUID.test(id) ? createServiceClient() : null;
  if (db) {
    await db
      .from("email_logs")
      .update({
        opened_at: new Date().toISOString(),
        status: "opened",
      })
      .eq("id", id)
      .is("opened_at", null);
  }

  return new NextResponse(PIXEL, {
    headers: {
      "Content-Type": "image/gif",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}
