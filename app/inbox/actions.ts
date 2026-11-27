"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, tokenFor } from "./auth";

export async function login(formData: FormData) {
  const pw = process.env.INBOX_PASSWORD;
  const given = String(formData.get("password") ?? "");
  if (!pw || given !== pw) redirect("/inbox?wrong=1");
  (await cookies()).set(COOKIE, tokenFor(pw), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
  });
  redirect("/inbox");
}

export async function logout() {
  (await cookies()).delete({ name: COOKIE, path: "/" });
  redirect("/inbox");
}
