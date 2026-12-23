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

Optional sound: put an mp3 you have the rights to in `public/`, then set `music: "/your-file.mp3"`. A play/pause button appears once the envelope opens.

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

## Hosting

Replies are saved to `data/rsvps.json`, so the site needs a host with a persistent disk: Railway, Render (with a disk), Fly.io or any VPS. Set `DASHBOARD_KEY`, `RSVP_NOTIFY_EMAIL`, `SMTP_USER` and `SMTP_PASS` in the host's environment variables.

On Vercel or Netlify the files are not kept between requests. There, replace the two storage functions in `src/lib/rsvp-store.ts` (`saveRsvp`, `listRsvps`) with a database such as Supabase, Neon or Upstash.
