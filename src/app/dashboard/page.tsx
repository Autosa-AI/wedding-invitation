import type { Metadata } from "next";
import { Suspense } from "react";
import { DeleteReply } from "@/components/DeleteReply";
import { LinkMaker } from "@/components/LinkMaker";
import { wedding } from "@/config/wedding";
import { emailConfigured } from "@/lib/notify";
import { checkKey, listRsvps, storageName } from "@/lib/rsvp-store";

export const metadata: Metadata = {
  title: "RSVP Dashboard",
  robots: { index: false, follow: false },
};

export default function Page(props: PageProps<"/dashboard">) {
  return (
    <main dir="ltr" lang="en" className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="font-display text-3xl text-ink">
        {wedding.couple.partner1.en} &amp; {wedding.couple.partner2.en}
      </h1>
      <p className="eyebrow mt-2">RSVP dashboard</p>
      <Suspense fallback={<p className="mt-10 text-sm text-muted">Loading replies…</p>}>
        <Dashboard searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/dashboard">["searchParams"] }) {
  const raw = (await searchParams).key;
  const key = typeof raw === "string" ? raw : undefined;

  if (!process.env.DASHBOARD_KEY) {
    return (
      <p className="frame mt-10 p-6 text-sm text-ink">
        Set <code className="font-mono">DASHBOARD_KEY</code> in <code className="font-mono">.env.local</code> (or in your host&apos;s
        environment variables) to turn on the dashboard.
      </p>
    );
  }

  if (!checkKey(key)) {
    return (
      <form className="frame mt-10 flex max-w-md flex-col gap-4 p-6" method="get">
        <label className="eyebrow" htmlFor="key">
          Dashboard key
        </label>
        <input id="key" name="key" type="password" required className="border-b border-line bg-transparent py-2 focus:border-accent focus:outline-none" />
        {key && <p className="text-xs text-[#a04a3c]">That key is not correct.</p>}
        <button className="bg-deep py-3 text-xs uppercase tracking-[0.25em] text-on-deep">Open</button>
      </form>
    );
  }

  const list = await listRsvps();
  const yes = list.filter((r) => r.attending);
  const no = list.filter((r) => !r.attending);
  const people = yes.reduce((n, r) => n + r.guests, 0);
  const stats = [
    { label: "Replies", value: list.length },
    { label: "Attending", value: yes.length },
    { label: "Total guests", value: people },
    { label: "Declined", value: no.length },
  ];

  return (
    <>
      <section className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="frame px-5 py-6 text-center">
            <p className="font-display text-4xl text-ink">{s.value}</p>
            <p className="eyebrow mt-2">{s.label}</p>
          </div>
        ))}
      </section>

      <p className="mt-6 text-sm text-muted">
        {emailConfigured() ? (
          <>Each new reply is emailed to {process.env.RSVP_NOTIFY_EMAIL}.</>
        ) : (
          <>
            Email notifications are off. Set <code className="font-mono">SMTP_USER</code> and{" "}
            <code className="font-mono">SMTP_PASS</code> in <code className="font-mono">.env.local</code> to receive each reply by email.
          </>
        )}{" "}
        Replies are saved in {storageName}.
      </p>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-xl">Replies</h2>
        <a
          href={`/api/rsvp?key=${encodeURIComponent(key!)}&format=csv`}
          className="border border-ink/70 px-4 py-2 text-[11px] uppercase tracking-[0.25em] hover:bg-ink hover:text-bg"
        >
          Download CSV
        </a>
      </div>

      <div className="mt-4 overflow-x-auto border border-line">
        <table className="w-full min-w-[800px] text-start text-sm">
          <thead className="bg-band text-[10px] uppercase tracking-[0.2em] text-muted">
            <tr>
              {["Name", "Reply", "Guests", "Email", "Dietary", "Message", "Updated", ""].map((h, i) => (
                <th key={i} className="px-4 py-3 text-start font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-muted">
                  No replies yet.
                </td>
              </tr>
            )}
            {list.map((r) => (
              <tr key={r.id} className="align-top">
                <td className="px-4 py-3 text-ink">{r.name}</td>
                <td className="px-4 py-3">
                  <span className={r.attending ? "text-deep" : "text-muted"}>{r.attending ? "Going" : "Not going"}</span>
                </td>
                <td className="px-4 py-3">{r.attending ? r.guests : "–"}</td>
                <td className="px-4 py-3">{r.email || "–"}</td>
                <td className="px-4 py-3">{r.dietary || "–"}</td>
                <td className="max-w-64 px-4 py-3 whitespace-pre-wrap">{r.message || "–"}</td>
                <td className="px-4 py-3 whitespace-nowrap text-muted">{new Date(r.updatedAt).toLocaleString("en-GB")}</td>
                <td className="px-4 py-3 text-end">
                  <DeleteReply id={r.id} name={r.name} dashboardKey={key!} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <LinkMaker />
    </>
  );
}
