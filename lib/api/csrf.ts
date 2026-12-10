/** Rejects cross-origin state-changing requests at the cookie-authenticated same-origin API boundary. */
export function isSameOriginMutation(request: Request): boolean {
  const expectedOrigin = new URL(request.url).origin;
  const origin = request.headers.get("origin");
  if (origin) return origin === expectedOrigin;

  // Some browser clients omit Origin on same-origin POSTs; an explicit same-origin Referer is a safe fallback.
  const referer = request.headers.get("referer");
  if (!referer) return false;
  try {
    return new URL(referer).origin === expectedOrigin;
  } catch {
    return false;
  }
}
