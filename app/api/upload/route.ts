import { NextResponse, after } from "next/server";
import { supabaseAdmin, ensureReplyBucket, signedUrl, REPLY_BUCKET } from "@/lib/supabase";
import { notify, notifyPhoto } from "@/lib/notify";
import { messageFor } from "@/lib/messages";

// Her photo or voice-note reply. The browser shrinks photos first, so files stay well under
// Vercel's 4.5 MB request limit.
const MAX = 4 * 1024 * 1024;
const TYPES: Record<string, { kind: "reply_photo" | "reply_voice"; ext: string }> = {
  "image/jpeg": { kind: "reply_photo", ext: "jpg" },
  "image/png": { kind: "reply_photo", ext: "png" },
  "image/webp": { kind: "reply_photo", ext: "webp" },
  "audio/webm": { kind: "reply_voice", ext: "webm" },
  "audio/ogg": { kind: "reply_voice", ext: "ogg" },
  "audio/mp4": { kind: "reply_voice", ext: "m4a" },
  "audio/mpeg": { kind: "reply_voice", ext: "mp3" },
  "audio/x-m4a": { kind: "reply_voice", ext: "m4a" },
  "audio/aac": { kind: "reply_voice", ext: "aac" },
};

export async function POST(req: Request) {
  const db = supabaseAdmin();
  if (!db) return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "bad form" }, { status: 400 });
  }
  const file = form.get("file");
  const visitId = String(form.get("visitId") ?? "").slice(0, 64).replace(/[^a-zA-Z0-9-]/g, "");
  const preview = form.get("preview") === "true";
  if (!(file instanceof File) || !visitId) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const baseType = file.type.split(";")[0].trim().toLowerCase();
  const t = TYPES[baseType];
  if (!t) return NextResponse.json({ error: `unsupported type ${baseType}` }, { status: 415 });
  if (file.size > MAX) return NextResponse.json({ error: "file too large" }, { status: 413 });

  await ensureReplyBucket(db);
  const path = `${visitId}/${Date.now()}.${t.ext}`;
  const up = await db.storage.from(REPLY_BUCKET).upload(path, await file.arrayBuffer(), {
    contentType: baseType,
    upsert: false,
  });
  if (up.error) {
    console.error("upload failed:", up.error.message);
    return NextResponse.json({ error: "could not upload" }, { status: 500 });
  }

  const { error } = await db.from("feedback").insert({
    visit_id: visitId,
    kind: t.kind,
    question: t.kind === "reply_photo" ? "Photo" : "Voice note",
    answer: path,
    preview,
    user_agent: (req.headers.get("user-agent") ?? "").slice(0, 300),
  });
  if (error) return NextResponse.json({ error: "could not save" }, { status: 500 });

  if (!preview) {
    after(async () => {
      if (t.kind === "reply_photo") {
        const url = await signedUrl(db, path, 60 * 60 * 24);
        if (url) await notifyPhoto(url, "📷 <b>She sent you a photo.</b>");
      } else {
        const msg = messageFor(t.kind, null, null);
        if (msg) await notify(msg);
      }
    });
  }
  return NextResponse.json({ ok: true });
}
