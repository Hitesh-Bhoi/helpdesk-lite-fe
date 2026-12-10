import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const TOKEN_COOKIE = "helpdesk_session";
const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

type Context = { params: Promise<{ action: string }> };

async function backendRequest(path: string, init?: RequestInit) {
  return fetch(`${API_BASE}${path}`, { ...init, cache: "no-store", headers: { "Content-Type": "application/json", ...init?.headers } });
}

export async function POST(request: Request, context: Context) {
  const { action } = await context.params;
  if (action === "logout") {
    const store = await cookies();
    store.delete(TOKEN_COOKIE);
    return NextResponse.json({ success: true, message: "Signed out" });
  }
  if (action !== "login" && action !== "signup") return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ success: false, message: "Invalid request body" }, { status: 400 }); }
  const response = await backendRequest(`/auth/${action}`, { method: "POST", body: JSON.stringify(body) });
  const payload = await response.json();
  if (!response.ok || action === "signup") return NextResponse.json(payload, { status: response.status });

  const token = payload?.data?.accessToken;
  const user = payload?.data?.user;
  if (typeof token !== "string" || !user) return NextResponse.json({ success: false, message: "Invalid authentication response" }, { status: 502 });

  const result = NextResponse.json({ success: true, message: payload.message, data: { user } });
  result.cookies.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return result;
}

export async function GET(_request: Request, context: Context) {
  const { action } = await context.params;
  if (action !== "me") return NextResponse.json({ success: false, message: "Not found" }, { status: 404 });
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token) return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });

  const response = await backendRequest("/auth/me", { headers: { Authorization: `Bearer ${token}` } });
  const payload = await response.json();
  if (response.status === 401) (await cookies()).delete(TOKEN_COOKIE);
  return NextResponse.json(payload, { status: response.status });
}
