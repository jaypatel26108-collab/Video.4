import { BASE, headers, checkAuth, json } from "../../../lib/veo";

export const maxDuration = 60;

export async function GET(req) {
  if (!checkAuth(req)) return json({ error: "Unauthorized" }, 401);
  const op = new URL(req.url).searchParams.get("op");
  if (!op || !/^models\/[\w.\-]+\/operations\/[\w\-]+$/.test(op)) return json({ error: "Bad operation id" }, 400);
  try {
    const r = await fetch(`${BASE}/${op}`, { headers: headers(), cache: "no-store" });
    const d = await r.json();
    const uri = d.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri;
    if (!uri) return json({ error: "Video not ready" }, 404);
    const v = await fetch(uri, { headers: { "x-goog-api-key": headers()["x-goog-api-key"] } });
    if (!v.ok || !v.body) return json({ error: `Download failed ${v.status}` }, 502);
    return new Response(v.body, { headers: { "Content-Type": "video/mp4", "Content-Disposition": "inline; filename=leo.mp4" } });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
