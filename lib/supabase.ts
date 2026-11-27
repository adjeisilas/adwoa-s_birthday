import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

// Server-only client using the service role key. The table has RLS on with no
// policies, so nothing can read or write it from the browser directly.
export function supabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  client ??= createClient(url, key, { auth: { persistSession: false } });
  return client;
}

export type FeedbackRow = {
  id: string;
  created_at: string;
  visit_id: string;
  kind: string;
  question: string | null;
  answer: string | null;
  preview: boolean;
  user_agent: string | null;
};

export const REPLY_BUCKET = "replies";

// Private bucket for her photo / voice replies. Created on first use.
export async function ensureReplyBucket(db: SupabaseClient) {
  const { data } = await db.storage.getBucket(REPLY_BUCKET);
  if (data) return;
  const { error } = await db.storage.createBucket(REPLY_BUCKET, { public: false, fileSizeLimit: "5MB" });
  if (error && !/already exists/i.test(error.message)) throw error;
}

export async function signedUrl(db: SupabaseClient, path: string, seconds = 60 * 60) {
  const { data } = await db.storage.from(REPLY_BUCKET).createSignedUrl(path, seconds);
  return data?.signedUrl ?? null;
}
