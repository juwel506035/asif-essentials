import { NextResponse } from "next/server";
import { adminToken } from "@/lib/orders";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { email, password } = body ?? {};
  const expectedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const submittedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!expectedEmail || submittedEmail !== expectedEmail || typeof password !== "string" || !password || password !== process.env.ADMIN_PASSWORD)
    return NextResponse.json({ error: "Wrong email or password" }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("admin", adminToken(), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("admin");
  return res;
}
