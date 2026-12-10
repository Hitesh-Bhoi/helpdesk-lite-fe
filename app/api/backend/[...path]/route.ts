import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const TOKEN_COOKIE = "helpdesk_session";
const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");
type Context = { params: Promise<{ path: string[] }> };

async function proxy(request: Request, context: Context) {
  const { path } = await context.params;
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const incoming = new URL(request.url);
  const target = `${API_BASE}/${path.map(encodeURIComponent).join("/")}${incoming.search}`;
  const headers = new Headers({ Authorization: token ? `Bearer ${token}` : "", "Content-Type": request.headers.get("content-type") ?? "application/json" });
  const response = await fetch(target, {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method) ? undefined : await request.arrayBuffer(),
    cache: "no-store",
  });
  const result = new NextResponse(response.body, { status: response.status, headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" } });
  if (response.status === 401) (await cookies()).delete(TOKEN_COOKIE);
  return result;
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const PUT = proxy;
export const DELETE = proxy;
