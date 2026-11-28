export const BASE = "https://generativelanguage.googleapis.com/v1beta";

export function apiKey() {
  const k = process.env.GEMINI_API_KEY;
  if (!k) throw new Error("GEMINI_API_KEY is not set on the server");
  return k;
}

export function headers() {
  return { "x-goog-api-key": apiKey(), "Content-Type": "application/json" };
}

export function checkAuth(req) {
  const pw = process.env.APP_PASSWORD;
  if (!pw) return false; // refuse to run unprotected
  return req.headers.get("x-app-password") === pw;
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}
