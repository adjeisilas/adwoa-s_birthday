import "server-only";

// Sends you a Telegram message. Silently does nothing if the bot isn't set up.
// TELEGRAM_BOT_TOKEN comes from @BotFather; TELEGRAM_CHAT_ID is your own chat id.

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// crude guard so a stranger hammering the API can't flood your phone
let windowStart = 0;
let sent = 0;
function allowed() {
  const now = Date.now();
  if (now - windowStart > 10 * 60_000) { windowStart = now; sent = 0; }
  return ++sent <= 30;
}

async function call(method: string, payload: Record<string, unknown>) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat || !allowed()) return;
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, ...payload }),
    });
    if (!r.ok) console.error("telegram:", r.status, await r.text());
  } catch (e) {
    console.error("telegram failed:", e);
  }
}

export function notify(text: string) {
  return call("sendMessage", { text, parse_mode: "HTML", disable_web_page_preview: true });
}

export function notifyPhoto(url: string, caption: string) {
  return call("sendPhoto", { photo: url, caption, parse_mode: "HTML" });
}

export { esc };
