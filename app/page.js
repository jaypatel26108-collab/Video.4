"use client";
import { useState, useRef, useEffect } from "react";
import { SCENES, STYLES } from "../lib/prompt";

const box = { width: "100%", padding: 10, marginBottom: 12, background: "#16161d", color: "#eee", border: "1px solid #333", borderRadius: 8, boxSizing: "border-box", fontSize: 16 };

async function shrink(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, "image/jpeg", 0.9));
}

export default function Home() {
  const [pw, setPw] = useState("");
  useEffect(() => { setPw(sessionStorage.getItem("pw") || ""); }, []);
  const [scene, setScene] = useState("opening");
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("");
  const [duration, setDuration] = useState(8);
  const [aspect, setAspect] = useState("16:9");
  const [resolution, setResolution] = useState("720p");
  const [face, setFace] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const stop = useRef(false);

  const H = { "x-app-password": pw };

  async function run() {
    setBusy(true); setVideoUrl(""); stop.current = false;
    sessionStorage.setItem("pw", pw);
    try {
      setStatus("Starting…");
      const fd = new FormData();
      fd.set("scene", scene); fd.set("prompt", prompt); fd.set("style", style || SCENES[scene]?.style || "thriller");
      fd.set("duration", duration); fd.set("aspect", aspect); fd.set("resolution", resolution);
      if (face) fd.set("face", await shrink(face), "face.jpg");
      const r = await fetch("/api/generate", { method: "POST", headers: H, body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      const op = d.operation;
      const started = Date.now();
      while (!stop.current) {
        await new Promise((x) => setTimeout(x, 8000));
        setStatus(`Generating… ${Math.round((Date.now() - started) / 1000)}s (usually 1–4 min)`);
        const s = await (await fetch(`/api/status?op=${encodeURIComponent(op)}`, { headers: H })).json();
        if (s.error) throw new Error(s.error);
        if (s.done) break;
      }
      setStatus("Downloading…");
      const v = await fetch(`/api/video?op=${encodeURIComponent(op)}`, { headers: H });
      if (!v.ok) throw new Error((await v.json()).error);
      setVideoUrl(URL.createObjectURL(await v.blob()));
      setStatus("Done ✔");
    } catch (e) {
      setStatus("Error: " + e.message);
    }
    setBusy(false);
  }

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: 20 }}>
      <h1 style={{ fontSize: 24 }}>🎬 Leo Video Agent</h1>
      <input style={box} type="password" placeholder="App password" value={pw} onChange={(e) => setPw(e.target.value)} />
      <select style={box} value={scene} onChange={(e) => setScene(e.target.value)}>
        {Object.keys(SCENES).map((k) => <option key={k} value={k}>{k}</option>)}
        <option value="">custom (write prompt below)</option>
      </select>
      <textarea style={{ ...box, height: 90 }} placeholder="Custom prompt (overrides scene)" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
      <select style={box} value={style} onChange={(e) => setStyle(e.target.value)}>
        <option value="">style: scene default</option>
        {Object.keys(STYLES).map((k) => <option key={k} value={k}>{k}</option>)}
      </select>
      <div style={{ display: "flex", gap: 8 }}>
        <select style={box} value={duration} onChange={(e) => setDuration(+e.target.value)}>{[4, 6, 8].map((n) => <option key={n} value={n}>{n}s</option>)}</select>
        <select style={box} value={aspect} onChange={(e) => setAspect(e.target.value)}><option>16:9</option><option>9:16</option></select>
        <select style={box} value={resolution} onChange={(e) => setResolution(e.target.value)}><option>720p</option><option>1080p</option></select>
      </div>
      <label style={{ display: "block", marginBottom: 12 }}>Face photo (optional)
        <input style={{ ...box, marginTop: 6 }} type="file" accept="image/*" onChange={(e) => setFace(e.target.files[0] || null)} />
      </label>
      <button style={{ ...box, background: busy ? "#444" : "#e50914", border: 0, fontWeight: 700 }} disabled={busy} onClick={run}>
        {busy ? "Working…" : "Generate"}
      </button>
      <p>{status}</p>
      {videoUrl && (<>
        <video src={videoUrl} controls playsInline style={{ width: "100%", borderRadius: 8 }} />
        <a href={videoUrl} download="leo.mp4" style={{ color: "#6cf" }}>Download MP4</a>
      </>)}
    </main>
  );
}

