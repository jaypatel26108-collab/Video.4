export const STYLES = {
  thriller: { camera: "slow tracking shot, shallow depth of field, anamorphic widescreen", lighting: "cold teal fluorescent light, wet concrete reflections, red signs glowing", grade: "high contrast, teal and orange grade, film grain, Hollywood thriller look" },
  romance: { camera: "slow two-shot, shallow depth of field, anamorphic widescreen", lighting: "warm wall lanterns, fairy lights, soft romantic glow", grade: "warm golden grade, film grain, Hollywood romance look" },
  success: { camera: "slow tracking shot, wide anamorphic widescreen, polished reflections", lighting: "bright sunlight streaming through hangar windows, polished metal", grade: "clean high-end grade, film grain, Hollywood success-montage look" },
  drama: { camera: "slow camera drift, anamorphic widescreen, moody framing", lighting: "blue and red city lights bokeh, rain on glass, warm lamp light inside", grade: "moody low-key grade, film grain, Hollywood drama look" },
  "neon-night": { camera: "slow push-in, anamorphic widescreen, neon reflections on wet streets", lighting: "neon city lights, car headlights, night haze", grade: "neon teal and magenta grade, film grain, Hollywood night-drive look" },
  finale: { camera: "epic wide shot, slow pull-back, anamorphic widescreen", lighting: "golden hour, pink and orange sunset sky, sea below", grade: "warm epic grade, film grain, emotional Hollywood finale look" },
};

export const SCENES = {
  opening: { style: "thriller", prompt: "A man in a tailored black suit and black shirt walks slowly through a dark underground car park at night, holding black Mercedes car keys, approaches a black luxury sedan, its taillights glow red" },
  "sunrise-drive": { style: "finale", prompt: "The same man drives a black luxury sedan through a big city at golden sunrise, warm orange sun flare through the windscreen, skyscrapers silhouetted, empty streets" },
  "emerald-meeting": { style: "romance", prompt: "The same man in a black suit walks up to a beautiful woman in a long emerald green satin dress outside a luxury house at night, warm wall lanterns and fairy lights, they face each other and smile softly" },
  jet: { style: "success", prompt: "The same man in a black suit walks confidently in front of a white private jet in a bright airport hangar with two companions, sunlight streaming through hangar windows, polished jet fuselage" },
  "penthouse-night": { style: "drama", prompt: "The same man in a black shirt stands alone by a huge penthouse window at night looking out over a neon city, rain on the glass, a woman in a white shirt sits pensively on a dark green sofa behind him, emotional distance between them" },
  finale: { style: "finale", prompt: "The same man in a black suit, silhouetted at sunset by the ocean, steps away from his black car and walks slowly toward a cliff railing overlooking the sea, pink and orange sky, purple clouds, waves below" },
};

const FACE_LINE = "Lead actor: the same man as in the reference image. Keep his face, hair and beard consistent.";

export function enhancePrompt(prompt, styleName, hasFace) {
  const s = STYLES[styleName];
  const parts = [prompt.trim()];
  if (hasFace) parts.push(FACE_LINE);
  parts.push(
    s
      ? `Cinematic Hollywood style: ${s.camera}. Lighting: ${s.lighting}. Colour grade: ${s.grade}.`
      : "Cinematic Hollywood style: anamorphic widescreen, film grain, high contrast, epic lighting."
  );
  return parts.join(" ");
}
