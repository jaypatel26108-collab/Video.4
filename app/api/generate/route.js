import { BASE, headers, checkAuth, json } from "../../../lib/veo";
import { enhancePrompt, SCENES } from "../../../lib/prompt";

export const maxDuration = 60;

export async function POST(req) {
  if (!checkAuth(req)) return json({ error: "Wrong or missing password (set APP_PASSWORD on Vercel)" }, 401);
  try {
    const form = await req.formData();
    const sceneKey = form.get("scene");
    const scene = SCENES[sceneKey];
    const custom = (form.get("prompt") || "").toString().trim();
    const prompt = custom || scene?.prompt;
    if (!prompt) return json({ error: "Pick a scene or write a prompt" }, 400);
    const style = form.get("style") || scene?.style || "thriller";
    const aspect = ["16:9", "9:16"].includes(form.get("aspect")) ? form.get("aspect") : "16:9";
    const duration = [4, 6, 8].includes(Number(form.get("duration"))) ? Number(form.get("duration")) : 8;
    const resolution = form.get("resolution") === "1080p" ? "1080p" : "720p";

    const face = form.get("face");
    const instance = {};
    if (face && typeof face === "object" && face.size > 0) {
      const buf = Buffer.from(await face.arrayBuffer());
      instance.image = { bytesBase64Encoded: buf.toString("base64"), mimeType: face.type || "image/jpeg" };
    }
    instance.prompt = enhancePrompt(prompt, style, !!instance.image);

    const model = process.env.VEO_MODEL || "veo-3.1-generate-preview";
    const r = await fetch(`${BASE}/models/${model}:predictLongRunning`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        instances: [instance],
        parameters: { aspectRatio: aspect, durationSeconds: duration, resolution },
      }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) return json({ error: data?.error?.message || `Veo error ${r.status}` }, r.status);
    if (!data.name) return json({ error: "Veo returned no operation" }, 502);
    return json({ operation: data.name });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
