import "server-only";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

export type Rsvp = {
  id: string;
  name: string;
  email: string;
  attending: boolean;
  guests: number;
  dietary: string;
  message: string;
  lang: string;
  createdAt: string;
  updatedAt: string;
};

export type RsvpInput = Omit<Rsvp, "id" | "createdAt" | "updatedAt">;

/**
 * Replies are kept in data/rsvps.json. That works on any server with a disk
 * (a VPS, Railway, Render, Docker). Serverless hosts such as Vercel do not
 * keep files, so swap these two functions for a database there.
 */
const FILE = path.join(process.cwd(), "data", "rsvps.json");

async function readAll(): Promise<Rsvp[]> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as Rsvp[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

async function writeAll(list: Rsvp[]) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(list, null, 2));
  await fs.rename(tmp, FILE);
}

// Writes run one after another so two guests replying at once never overwrite each other.
let queue: Promise<unknown> = Promise.resolve();

export function saveRsvp(input: RsvpInput, id?: string): Promise<Rsvp> {
  const run = queue.then(async () => {
    const list = await readAll();
    const now = new Date().toISOString();
    const existing = id ? list.find((r) => r.id === id) : undefined;
    if (existing) {
      Object.assign(existing, input, { updatedAt: now });
      await writeAll(list);
      return existing;
    }
    const record: Rsvp = { ...input, id: randomUUID(), createdAt: now, updatedAt: now };
    list.push(record);
    await writeAll(list);
    return record;
  });
  queue = run.catch(() => undefined);
  return run;
}

export async function listRsvps(): Promise<Rsvp[]> {
  const list = await readAll();
  return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function toCsv(list: Rsvp[]) {
  const cols: (keyof Rsvp)[] = ["name", "email", "attending", "guests", "dietary", "message", "lang", "updatedAt"];
  const cell = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // keep spreadsheet apps from running formulas
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [cols.join(","), ...list.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
}

/** True when the key matches DASHBOARD_KEY. Always false if that variable is unset. */
export function checkKey(key: string | null | undefined) {
  const expected = process.env.DASHBOARD_KEY;
  if (!expected || !key) return false;
  const a = Buffer.from(key);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
