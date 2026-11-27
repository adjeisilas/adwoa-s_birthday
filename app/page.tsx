import { cookies } from "next/headers";
import config from "@/birthday.config";
import Experience from "@/components/Experience";
import Boot, { type ClientConfig } from "@/components/Boot";
import { COOKIE, isValid } from "@/app/inbox/auth";

// decided on every request: locked or not, which clues are out yet
export const dynamic = "force-dynamic";

// "today" as a YYYY-MM-DD string in the birthday's own time zone (from its "+00:00" suffix)
function todayInBirthdayZone(now: number) {
  const m = config.birthday.match(/([+-])(\d\d):?(\d\d)$/);
  const offsetMin = m ? (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0;
  return new Date(now + offsetMin * 60_000).toISOString().slice(0, 10);
}

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const authed = isValid((await cookies()).get(COOKIE)?.value);
  // ?preview only works for you (logged in at /inbox), so she can't skip the countdown
  const preview = "preview" in sp && authed;
  const now = Date.now();
  const unlockAt = Date.parse(config.birthday);
  const locked = config.lockUntilBirthday !== false && now < unlockAt && !preview;

  const today = todayInBirthdayZone(now);
  const teasers = (config.teasers ?? []).filter((t) => preview || t.date <= today);

  let client: ClientConfig;
  if (locked) {
    // only what the countdown page needs — the rest stays on the server until the day
    client = {
      herName: config.herName,
      nickname: config.nickname,
      fromName: config.fromName,
      birthday: config.birthday,
      lockUntilBirthday: true,
      teasers,
      teaserTotal: (config.teasers ?? []).length,
      __locked: true,
      __preview: false,
      __askedPreview: "preview" in sp,
    };
  } else {
    client = { ...config, teasers, teaserTotal: (config.teasers ?? []).length, __locked: false, __preview: preview, __askedPreview: "preview" in sp };
  }

  return (
    <>
      <Experience />
      <Boot config={client} />
    </>
  );
}
