import { BASE, json } from "../../../lib/veo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const r = await fetch(`${BASE}/videos/models`, { cache: "no-store" });
    const d = await r.json();
    if (!r.ok) return json({ error: `Models error ${r.status}` }, 502);
    const models = (d.data || []).map((m) => {
      const prices = Object.values(m.pricing_skus || {}).map(Number).filter((n) => !isNaN(n));
      return {
        id: m.id,
        name: m.name,
        durations: m.supported_durations || [],
        resolutions: m.supported_resolutions || [],
        aspects: m.supported_aspect_ratios || [],
        price: prices.length ? Math.min(...prices) : null,
      };
    });
    models.sort((a, b) => (a.price ?? 99) - (b.price ?? 99));
    return json({ models });
  } catch (e) {
    return json({ error: e.message }, 500);
  }
}
