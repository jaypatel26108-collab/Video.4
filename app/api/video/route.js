import { BASE, orHeaders, checkAuth, validId, json } from "../../../lib/veo";

export const maxDuration = 60;

export async function GET(req) {
  if (!checkAuth(req)) return json({ error: "Unauthorized" }, 401);
  const id = new URL(req.url).searchParams.get("id");
  if (!validId(id)) return json({ error: "Bad job id" }, 400);
  try {
    const v = await fetch(`${BASE}/videos/${id}/content?index=0`, { headers: orHeaders() });
    if (!v.ok || !v.body) return json({ error: `Download failed ${v.status}` }, 502);
    return new Response(v.body, { headers: { "Content-Type": "video/mp4", "Content-Disposition": "inline; filename=leo.mp4" } });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
