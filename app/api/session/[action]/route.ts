import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isSameOriginMutation } from "@/lib/api/csrf";
import { getBackendApiBaseUrl } from "@/lib/api/backend-url";
import type { ApiSuccess } from "@/lib/types/api";
import type { BackendLoginResponse } from "@/lib/types/auth";

const TOKEN_COOKIE = "helpdesk_session";
const API_BASE = getBackendApiBaseUrl();

type Context = { params: Promise<{ action: string }> };

// This function sends a request to the backend service. It constructs the target URL based on the provided path and includes any additional request initialization options. The function ensures that the request is not cached and sets the Content-Type header to application/json by default, while allowing for additional headers to be specified in the init parameter.
async function backendRequest(path: string, init?: RequestInit) {
  return fetch(`${API_BASE}${path}`, {
    ...init,
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
}

// This function handles POST requests for user authentication actions such as login, signup, and logout. It verifies the request origin, processes the request body, and communicates with the backend service to perform the requested action. Depending on the action, it may set or delete authentication cookies and return appropriate responses based on the success or failure of the operation.
export async function POST(request: Request, context: Context) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { success: false, message: "Request origin could not be verified" },
      { status: 403 },
    );
  }
  const { action } = await context.params;
  if (action === "logout") {
    const store = await cookies();
    store.delete(TOKEN_COOKIE);
    return NextResponse.json({ success: true, message: "Signed out" });
  }
  if (action !== "login" && action !== "signup")
    return NextResponse.json(
      { success: false, message: "Not found" },
      { status: 404 },
    );

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body" },
      { status: 400 },
    );
  }
  if (!API_BASE)
    return NextResponse.json(
      { success: false, message: "Backend service is not configured" },
      { status: 503 },
    );
  let response: Response;
  let payload: unknown;
  try {
    response = await backendRequest(`/auth/${action}`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    payload = await response.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Backend service is unavailable" },
      { status: 503 },
    );
  }
  const authPayload = payload as ApiSuccess<BackendLoginResponse> | null;
  if (!response.ok || action === "signup")
    return NextResponse.json(payload, { status: response.status });

  const token = authPayload?.data?.accessToken;
  const user = authPayload?.data?.user;
  if (typeof token !== "string" || !user)
    return NextResponse.json(
      { success: false, message: "Invalid authentication response" },
      { status: 502 },
    );

  const result = NextResponse.json({
    success: true,
    message: authPayload?.message,
    data: { user },
  });
  result.cookies.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return result;
}

// This function handles GET requests for retrieving the authenticated user's information. It checks the request parameters to ensure the action is "me", verifies the presence of an authentication token in cookies, and communicates with the backend service to fetch the user's data. If successful, it returns the user's information; otherwise, it returns appropriate error responses based on the situation.
export async function GET(_request: Request, context: Context) {
  const { action } = await context.params;
  if (action !== "me")
    return NextResponse.json(
      { success: false, message: "Not found" },
      { status: 404 },
    );
  const token = (await cookies()).get(TOKEN_COOKIE)?.value;
  if (!token)
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  if (!API_BASE)
    return NextResponse.json(
      { success: false, message: "Backend service is not configured" },
      { status: 503 },
    );

  let response: Response;
  let payload: unknown;
  try {
    response = await backendRequest("/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    payload = await response.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Backend service is unavailable" },
      { status: 503 },
    );
  }
  if (response.status === 401) (await cookies()).delete(TOKEN_COOKIE);
  return NextResponse.json(payload, { status: response.status });
}
