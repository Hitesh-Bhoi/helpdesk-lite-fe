import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isSameOriginMutation } from "@/lib/api/csrf";
import { getBackendApiBaseUrl } from "@/lib/api/backend-url";

const TOKEN_COOKIE = "helpdesk_session";
const API_BASE = getBackendApiBaseUrl();
type Context = { params: Promise<{ path: string[] }> };

// This function acts as a proxy for API requests to the backend service. It checks the request method and origin, constructs the target URL based on the incoming request, and forwards the request to the backend. It also handles authentication by including a token from cookies in the Authorization header. If the backend service is unavailable or if there are any issues with the request, it returns appropriate error responses.
async function proxy(request: Request, context: Context) {
  if (
    !["GET", "HEAD", "OPTIONS"].includes(request.method) &&
    !isSameOriginMutation(request)
  ) {
    return NextResponse.json(
      { success: false, message: "Request origin could not be verified" },
      { status: 403 },
    );
  }
  if (!API_BASE) {
    return NextResponse.json(
      { success: false, message: "Backend service is not configured" },
      { status: 503 },
    );
  }
  const { path } = await context.params;
  if (
    !path.length ||
    path.some((segment) => segment === "." || segment === "..")
  ) {
    return NextResponse.json(
      { success: false, message: "Invalid API path" },
      { status: 400 },
    );
  }
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  const incoming = new URL(request.url);
  const target = `${API_BASE}/${path.map(encodeURIComponent).join("/")}${incoming.search}`;
  const headers = new Headers({
    Authorization: token ? `Bearer ${token}` : "",
    "Content-Type": request.headers.get("content-type") ?? "application/json",
  });
  let response: Response;
  try {
    response = await fetch(target, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method)
        ? undefined
        : await request.arrayBuffer(),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Backend service is unavailable" },
      { status: 503 },
    );
  }
  const result = new NextResponse(response.body, {
    status: response.status,
    headers: {
      "Content-Type":
        response.headers.get("content-type") ?? "application/json",
    },
  });
  if (response.status === 401) (await cookies()).delete(TOKEN_COOKIE);
  return result;
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
