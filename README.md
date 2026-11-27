# Birthday surprise (Next.js + Supabase, ready for Vercel)

```
birthday.config.ts      ← EDIT THIS: her name, texts, photo and video list
public/media/photos/    ← put her pictures here
public/media/videos/    ← put videos here
public/media/music/     ← optional song
supabase/schema.sql     ← run once in Supabase (stores her answers)
app/inbox/              ← your private page where you read her answers
```

---

## 1. Run it on your computer
In this folder, open a terminal and run:

```
npm install
npm run dev
```

To see everything before the 18th:
1. Open **http://localhost:3000/inbox** and log in with your `INBOX_PASSWORD`.
2. Then open **http://localhost:3000/?preview**.

`?preview` only works while you're logged in, so she can't use it to skip the countdown. To jump straight to one page, use `?preview&scene=cake`. The pages are `intro`, `hello`, `quiz`, `reasons`, `memories`, `sky`, `video`, `cake`, `letter`, `wishes`, `gift`, `openwhen`, `reply` and `finale`.

Your preview visits are labelled "test" in the inbox and never send you Telegram alerts.

## What's in it (all set in `birthday.config.ts`)
| Feature | Config section | Notes |
|---|---|---|
| Link preview card on WhatsApp/Telegram | `linkPreview` | Shows her name and your line. Use a shorter `name` if the full one is long. |
| Daily clues on the countdown | `teasers` | Each clue appears on its `date` (in the birthday's time zone). `photo` + `blur` are optional. Until the 18th, the server sends only the clues already released, so she can't read ahead in the page source. |
| 3D night sky | `sky` | The real sky for that date, time and place. To get lat/lon: in Google Maps, right-click the spot and click the numbers to copy them. |
| Scratch-card gift | `gift` | `reveal` is the big line, `lines` the details. Set `reveal: ""` to remove the page. |
| Open-when letters | `openWhen` | She can come back to these any time. After she's seen the whole site once, the first page offers her a shortcut to them. |
| Her reply | `replyPage` | Text, a photo and/or a voice note (up to 2 min). Photos and voice notes are stored privately in a Supabase Storage bucket called `replies`, created automatically. |

## 2. Her name
Open `birthday.config.ts` and change:
```ts
herName: "Abena",
nickname: "my sunshine",
fromName: "Kwame",
```
The quiz, reasons, letter and wishes are in the same file. Keep the quotes and commas.

## 3. Her pictures
1. Copy the photos into `public/media/photos/`, e.g. `beach.jpg`.
2. In `birthday.config.ts`, list them. **Start the path with `/media/...`** (no `public`):
   ```ts
   photos: [
     { src: "/media/photos/beach.jpg", caption: "that beach day" },
     { src: "/media/photos/dinner.jpg", caption: "our first dinner" },
   ],
   ```
6–12 photos look best. Delete the `photo-*.svg` placeholders when you're done.

## 4. Videos
**Small videos (under ~40 MB):** copy them into `public/media/videos/` and add:
```ts
videos: [
  { src: "/media/videos/us.mp4", caption: "a moment for you" },
],
```

**Big videos:** GitHub refuses files over 100 MB, so upload those to Supabase instead:
Supabase → **Storage** → New bucket `media` (tick **Public**) → upload → click the file → **Copy URL**. Then paste the URL into the config:
```ts
{ src: "https://xxxx.supabase.co/storage/v1/object/public/media/us.mp4", caption: "us" },
```

## 5. Set up Supabase (so you get her answers)
1. Create a free project at supabase.com.
2. **SQL Editor → New query**: paste everything from `supabase/schema.sql`, then **Run**.
3. **Project Settings → API**: copy the **Project URL** and the **service_role** key.
4. Put them in `.env.local` in this folder, using `.env.example` as the template:
   ```
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   INBOX_PASSWORD=something-only-you-know
   INBOX_TIMEZONE=Africa/Accra
   ```
   The service_role key is secret. Don't share it, and don't put it in `birthday.config.ts`.

## 5b. Telegram alerts (optional, recommended)
Get a message on your phone the moment she opens it, peeks at a clue, scratches the gift, opens a letter or writes back. Her photos arrive right in the chat.
1. In Telegram, search **@BotFather** → send `/newbot` → pick a name → copy the **token**.
2. Open your new bot and send it any message (e.g. "hi").
3. In a browser, open `https://api.telegram.org/bot<TOKEN>/getUpdates` (put your token in place of `<TOKEN>`). Find `"chat":{"id":123456789` and copy that number.
4. Add both to `.env.local` and to Vercel:
   ```
   TELEGRAM_BOT_TOKEN=123456:ABC...
   TELEGRAM_CHAT_ID=123456789
   ```
Quiz answers and the cake don't ping you, to avoid spam. They still appear in the inbox.

## 6. Reading her answers (the feedback)
Open **/inbox** on your site (e.g. `https://your-site.vercel.app/inbox`) and enter your `INBOX_PASSWORD`. Each time she opens the link you'll see:
- when she opened it,
- what she picked in each quiz question,
- that she blew out the candles,
- which wishes she chose,
- **the note she wrote back to you**, and whether she reached the end.

Your own `?preview` test runs are hidden by default. Click "Show my test runs" to see them. Everything is also in Supabase → **Table Editor → feedback**.

## 7. Put it on Vercel and get the link
**Option A: GitHub (recommended)**
1. Create a **private** repository on GitHub and push this folder to it.
2. At vercel.com: **Add New → Project** → import the repo → framework "Next.js" (detected automatically).
3. Before you click Deploy, open **Environment Variables** and add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `INBOX_PASSWORD`, `INBOX_TIMEZONE`, plus `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` if you set up alerts. Tick **Production** for each.
4. Deploy. You get a link like `https://for-abena.vercel.app`. You can rename it under Settings → Domains.

**Option B: no GitHub.** In this folder, run `npx vercel` and follow the prompts. Add the same environment variables in the Vercel dashboard, then run `npx vercel --prod`.

After any change to photos or text, push again (or run `npx vercel --prod`) and the link updates.

**On the 18th, send her the link without `?preview`.** Before midnight it shows the countdown, then it opens by itself.
