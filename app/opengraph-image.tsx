import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import config from "@/birthday.config";

export const alt = "A little something, made just for you";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export default async function Image() {
  const dir = join(process.cwd(), "assets/fonts");
  const [serif, serifItalic, text] = await Promise.all([
    readFile(join(dir, "instrument-serif-latin-400-normal.woff")),
    readFile(join(dir, "instrument-serif-latin-400-italic.woff")),
    readFile(join(dir, "newsreader-latin-400-normal.woff")),
  ]);
  const name = (config.linkPreview?.name || config.herName).trim();
  const d = new Date(config.birthday);
  const nameSize = name.length > 22 ? 84 : name.length > 14 ? 108 : 140;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative",
          alignItems: "center", justifyContent: "center", padding: "0 80px",
          background: "radial-gradient(120% 90% at 50% 0%, #5a1426 0%, #2a0711 45%, #14070b 100%)",
          color: "#fbe7e1", fontFamily: "Newsreader",
        }}
      >
        {/* thin gold frame */}
        <div style={{ position: "absolute", top: 28, left: 28, right: 28, bottom: 28, border: "1px solid rgba(201,164,106,.45)", borderRadius: 8, display: "flex" }} />
        <div style={{ fontSize: 22, letterSpacing: 9, textTransform: "uppercase", color: "rgba(241,194,187,.7)", display: "flex" }}>
          {`for you · ${d.getUTCDate()} · ${ROMAN[d.getUTCMonth()]}`}
        </div>
        <div style={{ fontFamily: "Instrument Serif", fontSize: nameSize, lineHeight: 1, marginTop: 26, textAlign: "center", display: "flex" }}>
          {name}
        </div>
        <div style={{ fontFamily: "Instrument Serif Italic", fontSize: 46, color: "#e77f8e", marginTop: 24, display: "flex" }}>
          {config.linkPreview?.line || "a little something, made just for you"}
        </div>
        <svg width="54" height="50" viewBox="0 0 100 92" style={{ marginTop: 36 }}>
          <path fill="#e77f8e" d="M50 88C20 66 4 50 4 30 4 15 15 4 29 4c9 0 16 5 21 12C55 9 62 4 71 4c14 0 25 11 25 26 0 20-16 36-46 58z" />
        </svg>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
        { name: "Instrument Serif Italic", data: serifItalic, style: "normal", weight: 400 },
        { name: "Newsreader", data: text, style: "normal", weight: 400 },
      ],
    }
  );
}
