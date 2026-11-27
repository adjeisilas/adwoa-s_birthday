"use client";

import { useEffect } from "react";
import type { BirthdayConfig } from "@/birthday.config";

export type ClientConfig = Partial<BirthdayConfig> & {
  birthday: string;
  teaserTotal: number;
  __locked: boolean;
  __preview: boolean;
  __askedPreview: boolean;
};

declare global {
  interface Window {
    BIRTHDAY?: ClientConfig;
    __birthdayBooted?: boolean;
  }
}

// Plain scripts, loaded in order: Three.js → effects → cake → page logic.
const SCRIPTS = ["/vendor/three.min.js", "/js/fx.js", "/js/cake.js", "/js/sky.js", "/js/scratch.js", "/js/app.js"];

function load(src: string) {
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `${src}?v=${process.env.NEXT_PUBLIC_BUILD_ID ?? "dev"}`;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`failed to load ${src}`));
    document.body.appendChild(s);
  });
}

export default function Boot({ config }: { config: ClientConfig }) {
  useEffect(() => {
    if (window.__birthdayBooted) return;
    window.__birthdayBooted = true;
    window.BIRTHDAY = config;
    (async () => {
      for (const src of SCRIPTS) {
        try {
          await load(src);
        } catch (e) {
          // the cake falls back gracefully if Three.js is missing; everything else is required
          if (!src.includes("three")) throw e;
        }
      }
    })();
  }, [config]);
  return null;
}
