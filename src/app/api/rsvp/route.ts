import { isLang } from "@/config/i18n";
import { wedding } from "@/config/wedding";
import { after } from "next/server";
import { notifyRsvp } from "@/lib/notify";
import { checkKey, deleteRsvp, listRsvps, saveRsvp, toCsv } from "@/lib/rsvp-store";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** A guest sends or updates their reply. */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = text(body.name, 80);
  const attending = body.attending === "yes" ? true : body.attending === "no" ? false : null;
  if (!name || attending === null) {
    return Response.json({ error: "Name and attendance are required" }, { status: 400 });
  }
  const guests = attending ? Math.min(Math.max(Math.round(Number(body.guests) || 1), 1), wedding.rsvp.maxGuests) : 0;
  const id = typeof body.id === "string" && /^[0-9a-f-]{36}$/.test(body.id) ? body.id : undefined;

  const saved = await saveRsvp(
    {
      name,
      email: text(body.email, 120),
      attending,
      guests,
      dietary: attending ? text(body.dietary, 200) : "",
      message: text(body.message, 600),
      lang: isLang(body.lang) ? body.lang : wedding.defaultLang,
    },
    id,
  );
  // Email the couple after the guest already has their answer, so a slow or
  // failing mail server never delays or breaks the RSVP.
  after(async () => {
    try {
      await notifyRsvp(saved, saved.createdAt !== saved.updatedAt);
    } catch (err) {
      console.error("RSVP email failed:", err);
    }
  });
  return Response.json({ id: saved.id });
}

/** The couple downloads replies: /api/rsvp?key=…&format=csv */
export async function GET(request: Request) {
  const url = new URL(request.url);
  if (!checkKey(url.searchParams.get("key"))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const list = await listRsvps();
  if (url.searchParams.get("format") === "csv") {
    return new Response("\uFEFF" + toCsv(list), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="rsvps.csv"',
      },
    });
  }
  return Response.json(list);
}

/** The couple deletes a reply from the dashboard. The key comes in a header so it is not written to request logs. */
export async function DELETE(request: Request) {
  if (!checkKey(request.headers.get("x-dashboard-key"))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/.test(id)) {
    return Response.json({ error: "Missing reply id" }, { status: 400 });
  }
  const deleted = await deleteRsvp(id);
  return Response.json({ deleted }, { status: deleted ? 200 : 404 });
}
