const UPSTREAM_FIREBASE_HOST = "https://ngwesaryin.firebaseapp.com";

const FORWARDED_REQUEST_HEADERS = [
  "accept",
  "accept-language",
  "cache-control",
  "content-type",
  "cookie",
  "pragma",
  "user-agent",
];

/**
 * Reverse-proxies Firebase first-party Auth & init paths (`/__/auth/*`, `/__/firebase/*`)
 * to `https://ngwesaryin.firebaseapp.com` so Google SSO runs on the first-party
 * `ngwesaryin` domain without third-party storage blocks or `firebaseapp.com` ISP blocks.
 */
export async function proxyToFirebaseHosting(request: Request): Promise<Response> {
  const incomingUrl = new URL(request.url);
  if (!incomingUrl.pathname.startsWith("/__/")) {
    return new Response("Not Found", { status: 404 });
  }

  const targetUrl = new URL(incomingUrl.pathname + incomingUrl.search, UPSTREAM_FIREBASE_HOST);
  const forwardHeaders = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const val = request.headers.get(name);
    if (val) forwardHeaders.set(name, val);
  }

  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";

  const upstreamRes = await fetch(targetUrl.toString(), {
    method,
    headers: forwardHeaders,
    body: hasBody ? request.body : undefined,
    redirect: "manual",
  });

  const responseHeaders = new Headers(upstreamRes.headers);
  // Allow same-origin framing for `/__/auth/iframe` while keeping clickjacking protection.
  responseHeaders.delete("content-security-policy");
  responseHeaders.set("X-Frame-Options", "SAMEORIGIN");
  responseHeaders.set("X-Content-Type-Options", "nosniff");
  responseHeaders.set("Referrer-Policy", "strict-origin-when-cross-origin");
  responseHeaders.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");

  const location = responseHeaders.get("location");
  if (location && location.startsWith(UPSTREAM_FIREBASE_HOST)) {
    responseHeaders.set("location", incomingUrl.origin + location.slice(UPSTREAM_FIREBASE_HOST.length));
  }

  return new Response(upstreamRes.body, {
    status: upstreamRes.status,
    statusText: upstreamRes.statusText,
    headers: responseHeaders,
  });
}
