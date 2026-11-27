import "server-only";
import { esc } from "./notify";

// What you get on Telegram for each thing she does. null = don't notify (still saved to the inbox).
export function messageFor(kind: string, question: string | null, answer: string | null): string | null {
  const a = esc(answer ?? "");
  switch (kind) {
    case "opened":
      return "💌 <b>She just opened her birthday gift.</b>";
    case "teaser":
      return `👀 She peeked at the countdown${a ? ` (${a})` : ""}.`;
    case "gift":
      return "🎁 She scratched off the gift card.";
    case "openwhen":
      return `📨 She opened <i>“Open when ${a}”</i>.`;
    case "wishes":
      return `✨ Her wishes for the year: ${a}`;
    case "reply":
      return `✉️ <b>She wrote back:</b>\n\n${a}`;
    case "reply_voice":
      return "🎙 <b>She sent you a voice note.</b> Listen in your inbox.";
    case "finished":
      return "🎆 She reached the very end.";
    default:
      return null; // quiz, cake → inbox only
  }
}
