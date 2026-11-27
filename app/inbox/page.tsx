import type { Metadata } from "next";
import { cookies } from "next/headers";
import { supabaseAdmin, signedUrl, type FeedbackRow } from "@/lib/supabase";
import { COOKIE, isValid } from "./auth";
import { login, logout } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Inbox", robots: { index: false, follow: false } };

const LABEL: Record<string, string> = {
  opened: "Opened",
  teaser: "Peeked",
  quiz: "Quiz",
  cake: "Cake",
  gift: "Gift",
  openwhen: "Letter",
  wishes: "Wishes",
  reply: "Her note",
  reply_photo: "Her photo",
  reply_voice: "Her voice",
  finished: "Finished",
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: process.env.INBOX_TIMEZONE || "UTC" });

export default async function Inbox({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const authed = isValid((await cookies()).get(COOKIE)?.value);

  if (!process.env.INBOX_PASSWORD) {
    return (
      <Shell>
        <h1 className="display">Inbox</h1>
        <p className="body">Set <code>INBOX_PASSWORD</code> in your environment variables to unlock this page.</p>
      </Shell>
    );
  }

  if (!authed) {
    return (
      <Shell>
        <p className="kicker">private</p>
        <h1 className="display">Her answers, <em>for your eyes.</em></h1>
        <form action={login} className="inbox-login">
          <input type="password" name="password" placeholder="Inbox password" autoComplete="current-password" required />
          <button type="submit">Open</button>
        </form>
        {sp.wrong && <p className="inbox-err">That&apos;s not it. Try again.</p>}
      </Shell>
    );
  }

  const db = supabaseAdmin();
  if (!db) {
    return (
      <Shell>
        <h1 className="display">Inbox</h1>
        <p className="body">Supabase isn&apos;t connected yet. Add <code>SUPABASE_URL</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code>.</p>
      </Shell>
    );
  }

  const showTests = sp.tests === "1";
  let query = db.from("feedback").select("*").order("created_at", { ascending: true }).limit(2000);
  if (!showTests) query = query.eq("preview", false);
  const { data, error } = await query;
  const rows = (data ?? []) as FeedbackRow[];

  // private photo / voice files → short-lived links just for this page view
  const media = new Map<string, string>();
  await Promise.all(
    rows
      .filter((r) => (r.kind === "reply_photo" || r.kind === "reply_voice") && r.answer)
      .map(async (r) => {
        const url = await signedUrl(db, r.answer!, 60 * 60);
        if (url) media.set(r.id, url);
      })
  );

  // group rows by visit, newest visit first
  const visits = new Map<string, FeedbackRow[]>();
  for (const r of rows) {
    if (!visits.has(r.visit_id)) visits.set(r.visit_id, []);
    visits.get(r.visit_id)!.push(r);
  }
  const list = [...visits.values()].reverse();
  const notes = rows.filter((r) => r.kind.startsWith("reply")).length;

  return (
    <Shell>
      <p className="kicker">private inbox</p>
      <h1 className="display">
        {list.length ? <>She&apos;s been here <em>{list.length === 1 ? "once" : `${list.length} times`}.</em></> : <>Nothing <em>yet.</em></>}
      </h1>
      <p className="body">
        {notes ? `${notes} message${notes > 1 ? "s" : ""} from her below.` : "When she opens the link, her answers show up here."}
      </p>
      <div className="inbox-links">
        <a href={showTests ? "/inbox" : "/inbox?tests=1"}>{showTests ? "Hide my test runs" : "Show my test runs (?preview)"}</a>
        <form action={logout}><button type="submit" style={{ font: "inherit", color: "var(--wine)", textDecoration: "underline" }}>Lock</button></form>
      </div>
      {error && <p className="inbox-err">Couldn&apos;t load: {error.message}</p>}

      {list.map((v) => (
        <article className="visit" key={v[0].visit_id}>
          <header>
            <b>
              Visit · {fmt(v[0].created_at)}
              {v[0].preview && <span className="tag">test</span>}
            </b>
            <small>{v.some((r) => r.kind === "finished") ? "reached the end" : "didn’t finish yet"}</small>
          </header>
          {v
            .filter((r) => r.kind !== "finished")
            .map((r) => (
              <div className={`entry ${r.kind}`} key={r.id}>
                <div className="k">{LABEL[r.kind] ?? r.kind} · {fmt(r.created_at).split(", ").pop()}</div>
                <div>
                  {r.question && !["reply", "reply_photo", "reply_voice", "openwhen", "teaser"].includes(r.kind) && <div className="q">{r.question}</div>}
                  {r.kind === "reply_photo" ? (
                    <div className="a">
                      {media.get(r.id) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <a href={media.get(r.id)} target="_blank" rel="noreferrer"><img src={media.get(r.id)} alt="Photo she sent" /></a>
                      ) : "(photo unavailable)"}
                    </div>
                  ) : r.kind === "reply_voice" ? (
                    <div className="a">{media.get(r.id) ? <audio controls src={media.get(r.id)} preload="none" /> : "(voice note unavailable)"}</div>
                  ) : r.kind === "openwhen" ? (
                    <div className="a">Opened “Open when {r.answer}”</div>
                  ) : r.kind === "teaser" ? (
                    <div className="a">Checked the countdown ({r.answer})</div>
                  ) : (
                    <div className="a">{r.answer ?? (r.kind === "opened" ? "Opened her gift" : "")}</div>
                  )}
                </div>
              </div>
            ))}
        </article>
      ))}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="inbox-page">
      <div className="inbox-wrap">{children}</div>
    </main>
  );
}
