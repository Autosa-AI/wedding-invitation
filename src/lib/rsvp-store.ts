import "server-only";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { Redis } from "@upstash/redis";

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
 * Where replies are kept:
 *   - Online (Vercel), in Upstash Redis: used whenever its settings are present
 *     (UPSTASH_REDIS_REST_URL / _TOKEN, or KV_REST_API_URL / _TOKEN as Vercel names them).
 *   - Otherwise in data/rsvps.json, for running on your own computer or a server with a disk.
 */
type Store = {
  get(id: string): Promise<Rsvp | undefined>;
  put(record: Rsvp): Promise<void>;
  remove(id: string): Promise<boolean>;
  all(): Promise<Rsvp[]>;
};

const useRedis = Boolean(
  (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL) &&
    (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN),
);

/** One Redis hash: field = reply id, value = the reply as JSON. */
function redisStore(): Store {
  const KEY = "wedding:rsvps";
  const redis = Redis.fromEnv();
  const parse = (v: unknown) => (typeof v === "string" ? (JSON.parse(v) as Rsvp) : (v as Rsvp));
  return {
    async get(id) {
      const v = await redis.hget(KEY, id);
      return v == null ? undefined : parse(v);
    },
    async put(record) {
      await redis.hset(KEY, { [record.id]: JSON.stringify(record) });
    },
    async remove(id) {
      return (await redis.hdel(KEY, id)) > 0;
    },
    async all() {
      const map = await redis.hgetall<Record<string, unknown>>(KEY);
      return map ? Object.values(map).map(parse) : [];
    },
  };
}

function fileStore(): Store {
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
  return {
    async get(id) {
      return (await readAll()).find((r) => r.id === id);
    },
    async put(record) {
      const list = (await readAll()).filter((r) => r.id !== record.id);
      list.push(record);
      await writeAll(list);
    },
    async remove(id) {
      const list = await readAll();
      const rest = list.filter((r) => r.id !== id);
      if (rest.length === list.length) return false;
      await writeAll(rest);
      return true;
    },
    all: readAll,
  };
}

const store: Store = useRedis ? redisStore() : fileStore();

// Writes run one after another so two guests replying at once never overwrite each other
// (Redis keeps each reply under its own field, so it is safe there as well).
let queue: Promise<unknown> = Promise.resolve();

export function saveRsvp(input: RsvpInput, id?: string): Promise<Rsvp> {
  const run = queue.then(async () => {
    const now = new Date().toISOString();
    const existing = id ? await store.get(id) : undefined;
    const record: Rsvp = existing
      ? { ...existing, ...input, updatedAt: now }
      : { ...input, id: randomUUID(), createdAt: now, updatedAt: now };
    await store.put(record);
    return record;
  });
  queue = run.catch(() => undefined);
  return run;
}

/** Removes a reply (from the dashboard). Resolves to false if there was no such reply. */
export function deleteRsvp(id: string): Promise<boolean> {
  const run = queue.then(() => store.remove(id));
  queue = run.catch(() => undefined);
  return run;
}

export async function listRsvps(): Promise<Rsvp[]> {
  const list = await store.all();
  return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/** Which storage is in use, for the dashboard. */
export const storageName = useRedis ? "Upstash Redis" : "data/rsvps.json";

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
