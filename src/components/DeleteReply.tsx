"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

/** Dashboard button that deletes one reply after asking for confirmation. */
export function DeleteReply({ id, name, dashboardKey }: { id: string; name: string; dashboardKey: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [refreshing, startRefresh] = useTransition();

  async function remove() {
    if (!window.confirm(`Delete the reply from "${name}"? This cannot be undone.`)) return;
    setBusy(true);
    setFailed(false);
    try {
      const res = await fetch(`/api/rsvp?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "x-dashboard-key": dashboardKey },
      });
      if (!res.ok && res.status !== 404) throw new Error(String(res.status));
      startRefresh(() => router.refresh());
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const working = busy || refreshing;
  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={remove}
        disabled={working}
        className="rounded-full border border-[#a04a3c]/40 px-3 py-1 text-[11px] text-[#a04a3c] transition hover:bg-[#a04a3c] hover:text-white disabled:opacity-50"
      >
        {working ? "Deleting…" : "Delete"}
      </button>
      {failed && <span className="text-[11px] text-[#a04a3c]">Could not delete. Try again.</span>}
    </span>
  );
}
