export const BASE = "https://openrouter.ai/api/v1";

export function orHeaders() {
  const k = process.env.OPENROUTER_API_KEY;
  if (!k) throw new Error("OPENROUTER_API_KEY is not set on the server");
  return { Authorization: `Bearer ${k}`, "Content-Type": "application/json" };
}

export function checkAuth(req) {
  const pw = process.env.APP_PASSWORD;
  if (!pw) return false; // refuse to run unprotected
  return req.headers.get("x-app-password") === pw;
}

export const validId = (id) => typeof id === "string" && /^[\w\-]+$/.test(id);

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}
