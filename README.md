# Osama & Tasneem · Nikah invitation

A digital invitation website: an envelope with a wax seal that opens on tap, then the invitation in Arabic (with an English switch), a Quranic verse, a countdown, the mosque with photos and a map, the programme, questions & answers, and an RSVP form whose replies go to a private dashboard.

Built with Next.js 16, React 19, Tailwind CSS 4 and Framer Motion.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Production: `npm run build && npm run start`.

## Change the content

Everything lives in **`src/config/wedding.ts`**: names, date, Hijri date, venue, photos, programme, FAQ, RSVP deadline, palette and default language. Every text has an `ar` and an `en` version. An empty list hides its section (for example `story: []`).

Interface wording (buttons, labels) is in `src/config/i18n.ts`.

Mosque photos are in `src/assets/mosque/`. They were resized and their metadata (including any location data) was removed. To change them, replace the files and update the `photos` list in the config.

The envelope opens with a short sound, `public/envelope-open.mp3`, timed to the animation. Set `openingSound: ""` in the config to turn it off. Phones on silent may not play it.

Optional background sound: put an mp3 you have the rights to in `public/`, then set `music: "/your-file.mp3"`. A play/pause button appears once the envelope opens.

## Personal guest links

Add the guest's name to the link, and the envelope greets them by name and fills it in on the RSVP form:

```
https://your-site.com/?to=أحمد%20ومريم
https://your-site.com/?to=Sarah&lang=en      (opens in English)
```

The dashboard has a link maker that builds and copies these for you.

## RSVP dashboard

`/dashboard` shows the replies, the total headcount and a CSV download. It is protected by the key in `.env.local`:

```
DASHBOARD_KEY=your-secret-key
```

Open `/dashboard?key=your-secret-key`, or enter the key on the page.

## RSVP emails

Every reply (and every changed reply) is emailed to the address in `RSVP_NOTIFY_EMAIL`. It is sent through Gmail, so fill in `.env.local`:

```
RSVP_NOTIFY_EMAIL=o.osamaalaa678@gmail.com
SMTP_USER=the-gmail-that-sends@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx
```

`SMTP_PASS` is a Gmail **App Password**, not your normal password: turn on 2-Step Verification in your Google Account, then open Security → App passwords and create one. The sender can be the same Gmail as the recipient.

If these are empty, replies are still saved and shown on the dashboard. The dashboard says whether emails are on.

## Hosting (Vercel)

1. Import the GitHub repo at vercel.com/new (framework: Next.js, no settings to change).
2. In the project, open **Storage → Create Database → Upstash for Redis** (free plan) and connect it to the project. It adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`; replies are then saved there.
3. In **Settings → Environment Variables** add `DASHBOARD_KEY`, `RSVP_NOTIFY_EMAIL`, `SMTP_USER` and `SMTP_PASS` (same values as `.env.local`).
4. Redeploy. Every push to `main` deploys again automatically.

The dashboard says where replies are saved. Without the Redis settings (e.g. on your own computer) they go to `data/rsvps.json`, which also works on any host with a persistent disk.
