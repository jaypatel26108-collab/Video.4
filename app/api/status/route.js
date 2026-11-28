import { BASE, headers, checkAuth, json } from "../../../lib/veo";

export async function GET(req) {
  if (!checkAuth(req)) return json({ error: "Unauthorized" }, 401);
  const op = new URL(req.url).searchParams.get("op");
  if (!op || !/^models\/[\w.\-]+\/operations\/[\w\-]+$/.test(op)) return json({ error: "Bad operation id" }, 400);
  try {
    const r = await fetch(`${BASE}/${op}`, { headers: headers(), cache: "no-store" });
    const d = await r.json();
    if (!r.ok) return json({ error: d?.error?.message || `Status error ${r.status}` }, r.status);
    if (d.error) return json({ done: true, error: d.error.message || "Generation failed" });
    if (!d.done) return json({ done: false });
    const sample = d.response?.generateVideoResponse?.generatedSamples?.[0];
    if (!sample) {
      const why = d.response?.generateVideoResponse?.raiMediaFilteredReasons?.[0];
      return json({ done: true, error: why || "Finished with no video (content filter?)" });
    }
    return json({ done: true });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
