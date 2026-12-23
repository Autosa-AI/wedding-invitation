import "server-only";
import nodemailer from "nodemailer";
import { wedding } from "@/config/wedding";
import type { Rsvp } from "./rsvp-store";

/**
 * Emails each RSVP to the couple. Configure in .env.local (or your host's settings):
 *   RSVP_NOTIFY_EMAIL  where replies are sent
 *   SMTP_USER          the Gmail address that sends them
 *   SMTP_PASS          a Gmail App Password (not your normal password)
 *   SMTP_HOST / SMTP_PORT  optional, default smtp.gmail.com:465
 * If any of the first three is missing, no email is sent and replies are still saved.
 */
export function emailConfigured() {
  return Boolean(process.env.RSVP_NOTIFY_EMAIL && process.env.SMTP_USER && process.env.SMTP_PASS);
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const EMAIL_RE = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

export function buildRsvpEmail(r: Rsvp, isUpdate: boolean) {
  const { partner1, partner2 } = wedding.couple;
  const status = r.attending ? `✅ سيحضر · Attending (${r.guests})` : "❌ اعتذر · Not attending";
  const subject = `${isUpdate ? "تعديل رد" : "رد جديد"} · ${r.name} · ${r.attending ? `يحضر ${r.guests}` : "اعتذار"}`;

  const rows: [string, string][] = [
    ["الاسم · Name", r.name],
    ["الرد · Reply", status],
    ["البريد · Email", r.email || "–"],
    ["رسالة · Message", r.message || "–"],
    ["اللغة · Language", r.lang === "ar" ? "العربية" : "English"],
    ["الوقت · Time", new Date(r.updatedAt).toLocaleString("en-GB", { timeZone: wedding.timeZone })],
  ];
  if (wedding.rsvp.askDietary && r.attending) rows.splice(3, 0, ["متطلبات غذائية · Dietary", r.dietary || "–"]);

  const text = [`${partner1.ar} & ${partner2.ar} · RSVP`, "", ...rows.map(([k, v]) => `${k}: ${v}`)].join("\n");

  const html = `<!doctype html>
<html dir="rtl" lang="ar"><body style="margin:0;background:#f4f0e7;padding:24px;font-family:Tahoma,Arial,sans-serif;color:#232a3d">
  <table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#fffdf8;border:1px solid #d4c8ae;border-collapse:collapse">
    <tr><td style="background:#1d2946;color:#f3ebd9;text-align:center;padding:22px 16px">
      <div style="font-size:12px;letter-spacing:2px;color:#ad8a48">RSVP · ${isUpdate ? "تعديل رد" : "رد جديد"}</div>
      <div style="font-size:24px;margin-top:6px">${esc(partner1.ar)} &amp; ${esc(partner2.ar)}</div>
    </td></tr>
    <tr><td style="padding:20px 22px">
      <table role="presentation" width="100%" style="border-collapse:collapse;font-size:15px">
        ${rows
          .map(
            ([k, v]) => `<tr>
          <td style="padding:10px 0;border-bottom:1px solid #ebe5d7;color:#77736a;white-space:nowrap;vertical-align:top;padding-left:14px">${esc(k)}</td>
          <td style="padding:10px 0;border-bottom:1px solid #ebe5d7;white-space:pre-wrap">${esc(v)}</td>
        </tr>`,
          )
          .join("")}
      </table>
    </td></tr>
  </table>
</body></html>`;

  return { subject, text, html };
}

export async function notifyRsvp(r: Rsvp, isUpdate: boolean) {
  if (!emailConfigured()) return;
  const port = Number(process.env.SMTP_PORT ?? 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  const { subject, text, html } = buildRsvpEmail(r, isUpdate);
  await transport.sendMail({
    from: { name: `دعوة ${wedding.couple.partner1.ar} و${wedding.couple.partner2.ar}`, address: process.env.SMTP_USER! },
    to: process.env.RSVP_NOTIFY_EMAIL,
    replyTo: EMAIL_RE.test(r.email) ? r.email : undefined,
    subject,
    text,
    html,
  });
}
