import { NextResponse, after } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { notify } from "@/lib/notify";
import { messageFor } from "@/lib/messages";

const KINDS = new Set(["opened", "teaser", "quiz", "cake", "gift", "openwhen", "wishes", "reply", "finished"]);

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : null);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }

  const kind = String(body.kind ?? "");
  const visitId = clip(body.visitId, 64);
  if (!KINDS.has(kind) || !visitId) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const db = supabaseAdmin();
  if (!db) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const preview = body.preview === true;
  const question = clip(body.question, 500);
  const answer = clip(body.answer, 4000);
  const { error } = await db.from("feedback").insert({
    visit_id: visitId,
    kind,
    question,
    answer,
    preview,
    user_agent: clip(req.headers.get("user-agent"), 300),
  });

  if (error) {
    console.error("feedback insert failed:", error.message);
    return NextResponse.json({ error: "could not save" }, { status: 500 });
  }

  // your own ?preview test runs never ping your phone
  const msg = preview ? null : messageFor(kind, question, answer);
  if (msg) after(() => notify(msg));

  return NextResponse.json({ ok: true });
}
