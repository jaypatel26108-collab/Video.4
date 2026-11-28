import { BASE, orHeaders, checkAuth, json } from "../../../lib/veo";
import { enhancePrompt, SCENES } from "../../../lib/prompt";

export const maxDuration = 60;

export async function POST(req) {
  if (!checkAuth(req)) return json({ error: "Wrong or missing password (set APP_PASSWORD on Vercel)" }, 401);
  try {
    const form = await req.formData();
    const model = (form.get("model") || "").toString();
    if (!/^[\w.\-]+\/[\w.\-]+$/.test(model)) return json({ error: "Pick a model" }, 400);
    const scene = SCENES[form.get("scene")];
    const prompt = (form.get("prompt") || "").toString().trim() || scene?.prompt;
    if (!prompt) return json({ error: "Pick a scene or write a prompt" }, 400);
    const style = form.get("style") || scene?.style || "thriller";

    const body = { model };
    const duration = Number(form.get("duration"));
    if (duration) body.duration = duration;
    if (form.get("resolution")) body.resolution = form.get("resolution").toString();
    if (form.get("aspect")) body.aspect_ratio = form.get("aspect").toString();

    const face = form.get("face");
    let hasFace = false;
    if (face && typeof face === "object" && face.size > 0) {
      const b64 = Buffer.from(await face.arrayBuffer()).toString("base64");
      const img = { type: "image_url", image_url: { url: `data:${face.type || "image/jpeg"};base64,${b64}` } };
      if (form.get("faceMode") === "first") body.frame_images = [{ ...img, frame_type: "first_frame" }];
      else body.input_references = [img];
      hasFace = true;
    }
    body.prompt = enhancePrompt(prompt, style, hasFace);

    const r = await fetch(`${BASE}/videos`, { method: "POST", headers: orHeaders(), body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return json({ error: d?.error?.message || d?.error || `OpenRouter error ${r.status}` }, r.status);
    return json({ id: d.id });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
