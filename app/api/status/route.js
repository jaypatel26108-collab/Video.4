import { BASE, orHeaders, checkAuth, validId, json } from "../../../lib/veo";

export async function GET(req) {
  if (!checkAuth(req)) return json({ error: "Unauthorized" }, 401);
  const id = new URL(req.url).searchParams.get("id");
  if (!validId(id)) return json({ error: "Bad job id" }, 400);
  try {
    const r = await fetch(`${BASE}/videos/${id}`, { headers: orHeaders(), cache: "no-store" });
    const d = await r.json();
    if (!r.ok) return json({ error: d?.error?.message || `Status error ${r.status}` }, r.status);
    if (d.status === "completed") return json({ done: true, cost: d.usage?.cost ?? null });
    if (["failed", "cancelled", "expired"].includes(d.status)) return json({ done: true, error: d.error || `Job ${d.status}` });
    return json({ done: false, status: d.status });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
