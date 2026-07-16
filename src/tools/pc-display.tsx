import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Field } from "../components/ui";
import { DualIO, formatBytes, sha } from "./shared";

const PIXEL_COLORS = ["#ff0000", "#00ff00", "#0000ff", "#ffffff", "#000000"];
const PIXEL_LABELS = ["Red", "Green", "Blue", "White", "Black"];

const KEY_ROWS = [
  ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "Backspace"],
  ["Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "\\"],
  ["Caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "Enter"],
  ["Shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "Shift"],
  ["Ctrl", "Alt", "Space", "Alt", "Ctrl"],
];

function normKey(k: string) {
  const map: Record<string, string> = { " ": "Space", Escape: "Esc", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" };
  return map[k] ?? (k.length === 1 ? k.toUpperCase() : k);
}

export function DeadPixelTool() {
  const [active, setActive] = useState(false);
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setActive(false); };
    const t = window.setInterval(() => setIdx((i) => (i + 1) % PIXEL_COLORS.length), 2000);
    window.addEventListener("keydown", onKey);
    return () => { window.clearInterval(t); window.removeEventListener("keydown", onKey); };
  }, [active]);
  if (active) {
    return (
      <div className="fullscreen-tool" style={{ background: PIXEL_COLORS[idx], cursor: "none" }} onClick={() => setIdx((i) => (i + 1) % PIXEL_COLORS.length)}>
        <div style={{ position: "fixed", bottom: 16, left: 16, color: PIXEL_COLORS[idx] === "#ffffff" ? "#000" : "#fff", fontFamily: "var(--mono)", opacity: 0.7 }}>
          {PIXEL_LABELS[idx]} - click or wait · Esc to exit
        </div>
      </div>
    );
  }
  return (
    <div className="stack">
      <p>Fullscreen color cycle (R/G/B/W/K) to hunt dead or stuck pixels.</p>
      <Button type="button" variant="primary" onClick={() => setActive(true)}>Start fullscreen cycle</Button>
    </div>
  );
}

export function StuckPixelTool() {
  const [run, setRun] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!run || !ref.current) return;
    const ctx = ref.current.getContext("2d")!;
    const w = ref.current.width;
    const h = ref.current.height;
    let id = 0;
    const tick = () => {
      const img = ctx.createImageData(w, h);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() > 0.5 ? 255 : 0;
        img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [run]);
  return (
    <div className="stack">
      <Button type="button" variant="primary" onClick={() => setRun((r) => !r)}>{run ? "Stop noise" : "Start noise flash"}</Button>
      <canvas ref={ref} width={480} height={270} style={{ width: "100%", borderRadius: 8, border: "1px solid var(--border)" }} />
    </div>
  );
}

export function UniformityTool() {
  const [color, setColor] = useState("#ffffff");
  const presets = ["#000000", "#ffffff", "#808080", "#ff0000", "#00ff00", "#0000ff"];
  return (
    <div className="stack">
      <div className="row">{presets.map((c) => <button key={c} type="button" className="color-swatch" style={{ width: 48, background: c, border: color === c ? "2px solid var(--accent)" : undefined }} onClick={() => setColor(c)} />)}</div>
      <div className="color-swatch" style={{ height: "min(60vh, 400px)", background: color }} />
    </div>
  );
}

export function BacklightTool() {
  return (
    <div className="stack">
      <p>Inspect backlight bleed in a dark room. Corners should stay true black.</p>
      <div className="fullscreen-tool" style={{ position: "relative", height: "min(70vh, 500px)", background: "#000", borderRadius: 8 }}>
        <div style={{ position: "absolute", inset: 24, border: "1px dashed #333", borderRadius: 4 }} />
        <div style={{ position: "absolute", bottom: 12, left: 12, color: "#444", fontSize: "0.8rem" }}>Look for glow at edges and corners</div>
      </div>
    </div>
  );
}

export function RefreshTestTool() {
  const [speed, setSpeed] = useState(4);
  return (
    <div className="stack">
      <Field label="Bar speed"><input className="input" type="range" min={1} max={20} value={speed} onChange={(e) => setSpeed(+e.target.value)} /></Field>
      <div style={{ height: 200, overflow: "hidden", background: "#111", borderRadius: 8, position: "relative" }}>
        <div style={{ position: "absolute", width: 40, height: "100%", background: "var(--accent)", animation: `move ${2 / speed}s linear infinite`, left: 0 }} />
        <style>{`@keyframes move { from { transform: translateX(-40px); } to { transform: translateX(calc(100vw)); } }`}</style>
      </div>
    </div>
  );
}

export function InputLagTool() {
  const [delays, setDelays] = useState<number[]>([]);
  const pending = useRef<number | null>(null);
  const onDown = () => { pending.current = performance.now(); };
  const onUp = () => {
    if (pending.current != null) {
      setDelays((d) => [Math.round(performance.now() - pending.current!), ...d].slice(0, 20));
      pending.current = null;
    }
  };
  const avg = delays.length ? Math.round(delays.reduce((a, b) => a + b, 0) / delays.length) : 0;
  return (
    <div className="stack">
      <p>Click and hold the pad; release to measure press-to-release latency.</p>
      <button type="button" className="color-swatch" style={{ height: 160, background: "var(--accent-soft)", border: "2px solid var(--accent)" }} onMouseDown={onDown} onMouseUp={onUp} onMouseLeave={onUp} />
      <span className="badge">Avg: {avg} ms · Last: {delays[0] ?? "-"} ms</span>
      <pre className="mono-block">{delays.join(" ms\n")}{delays.length ? " ms" : "No samples yet"}</pre>
    </div>
  );
}

export function KeyboardTesterTool() {
  const [hits, setHits] = useState<Set<string>>(new Set());
  const [last, setLast] = useState("");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = normKey(e.key);
      setLast(`${k} (${e.code})`);
      setHits((s) => new Set(s).add(k));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="stack">
      <span className="badge">Last: {last || "press a key"}</span>
      <Button type="button" variant="ghost" onClick={() => setHits(new Set())}>Reset</Button>
      {KEY_ROWS.map((row, ri) => (
        <div key={ri} className="kbd-grid" style={{ gridTemplateColumns: `repeat(${row.length}, minmax(36px, 1fr))` }}>
          {row.map((k) => (
            <div key={k} className={`kbd-key${hits.has(k) || hits.has(k.toUpperCase()) ? " hit" : ""}`}>{k}</div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function MouseTracerTool() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pts = useRef<{ x: number; y: number }[]>([]);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const draw = () => {
      ctx.fillStyle = "rgba(12,13,11,0.15)";
      ctx.fillRect(0, 0, c.width, c.height);
      const p = pts.current;
      if (p.length > 1) {
        ctx.strokeStyle = "#c8f542";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p[0].x, p[0].y);
        for (let i = 1; i < p.length; i++) ctx.lineTo(p[i].x, p[i].y);
        ctx.stroke();
      }
    };
    const onMove = (e: MouseEvent) => {
      const r = c.getBoundingClientRect();
      pts.current.push({ x: e.clientX - r.left, y: e.clientY - r.top });
      if (pts.current.length > 500) pts.current.shift();
      draw();
    };
    c.addEventListener("mousemove", onMove);
    return () => c.removeEventListener("mousemove", onMove);
  }, []);
  return (
    <div className="stack">
      <Button type="button" variant="ghost" onClick={() => { pts.current = []; const c = ref.current; c?.getContext("2d")?.clearRect(0, 0, c.width, c.height); }}>Clear trail</Button>
      <canvas ref={ref} width={800} height={400} style={{ width: "100%", background: "var(--bg)", borderRadius: 8, border: "1px solid var(--border)" }} />
    </div>
  );
}

export function GamepadTool() {
  const [pad, setPad] = useState<Gamepad | null>(null);
  const [state, setState] = useState("");
  useEffect(() => {
    const poll = () => {
      const gp = navigator.getGamepads()[0];
      setPad(gp ?? null);
      if (gp) {
        const btns = gp.buttons.map((b, i) => `${i}:${b.pressed ? 1 : 0}`).join(" ");
        const axes = gp.axes.map((a) => a.toFixed(2)).join(", ");
        setState(`Buttons: ${btns}\nAxes: ${axes}`);
      }
    };
    const id = setInterval(poll, 100);
    const onConn = () => poll();
    window.addEventListener("gamepadconnected", onConn);
    return () => { clearInterval(id); window.removeEventListener("gamepadconnected", onConn); };
  }, []);
  return (
    <div className="stack">
      <span className="badge">{pad ? pad.id : "Connect a gamepad and press buttons"}</span>
      <pre className="mono-block">{state || "No input yet"}</pre>
    </div>
  );
}

export function MicMeterTool() {
  const [level, setLevel] = useState(0);
  const [clip, setClip] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  useEffect(() => () => { streamRef.current?.getTracks().forEach((t) => t.stop()); }, []);
  async function start() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    const ctx = new AudioContext();
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteFrequencyData(data);
      const peak = Math.max(...data) / 255;
      setLevel(peak);
      setClip(peak > 0.95);
      requestAnimationFrame(tick);
    };
    tick();
  }
  return (
    <div className="stack">
      <Button type="button" variant="primary" onClick={start}>Start mic</Button>
      <div className="meter"><span style={{ width: `${level * 100}%`, background: clip ? "var(--danger)" : "var(--accent)" }} /></div>
      {clip && <span className="badge" style={{ color: "var(--danger)" }}>Clipping</span>}
    </div>
  );
}

export function SpeakerTestTool() {
  const ctxRef = useRef<AudioContext | null>(null);
  function tone(freq: number, pan: number, dur = 0.4) {
    const ctx = ctxRef.current ?? new AudioContext();
    ctxRef.current = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    osc.frequency.value = freq;
    panner.pan.value = pan;
    gain.gain.value = 0.2;
    osc.connect(gain).connect(panner).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }
  return (
    <div className="row">
      <Button type="button" onClick={() => tone(440, -1)}>Left 440Hz</Button>
      <Button type="button" onClick={() => tone(440, 1)}>Right 440Hz</Button>
      <Button type="button" onClick={() => tone(880, 0)}>Center 880Hz</Button>
      <Button type="button" onClick={() => { let f = 200; const id = setInterval(() => { tone(f, 0, 0.15); f += 50; if (f > 1200) clearInterval(id); }, 200); }}>Sweep</Button>
    </div>
  );
}

export function WebcamTool() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [info, setInfo] = useState("");
  async function start() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    if (videoRef.current) videoRef.current.srcObject = stream;
    const track = stream.getVideoTracks()[0];
    const s = track.getSettings();
    setInfo(`${track.label}\n${s.width}×${s.height} @ ${s.frameRate ?? "?"}fps`);
  }
  return (
    <div className="stack">
      <Button type="button" variant="primary" onClick={start}>Start camera</Button>
      <video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", maxHeight: 360, borderRadius: 8, transform: "scaleX(-1)" }} />
      <pre className="mono-block">{info}</pre>
    </div>
  );
}

export function ClipboardSandboxTool() {
  const [notes, setNotes] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  return (
    <div className="stack">
      <textarea className="textarea" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Session-only notes…" />
      <div className="row">
        <Button type="button" onClick={() => { setNotes((n) => [draft, ...n]); setDraft(""); }}>Save note</Button>
        <Button type="button" variant="ghost" onClick={async () => { await navigator.clipboard.writeText(draft); }}>Copy to system clipboard</Button>
      </div>
      {notes.map((n, i) => <div key={i} className="panel" style={{ padding: "0.65rem" }}>{n}</div>)}
    </div>
  );
}

export function FileInspectorTool() {
  const [rows, setRows] = useState<{ name: string; size: string; type: string; hash: string }[]>([]);
  async function onFiles(files: FileList) {
    const out = await Promise.all([...files].map(async (f) => ({
      name: f.name,
      size: formatBytes(f.size),
      type: f.type || "unknown",
      hash: (await sha("SHA-256", await f.text())).slice(0, 16) + "…",
    })));
    setRows(out);
  }
  return (
    <div className="stack">
      <input type="file" multiple onChange={(e) => e.target.files && onFiles(e.target.files)} />
      <pre className="mono-block">{rows.map((r) => `${r.name}\n  ${r.size} · ${r.type} · ${r.hash}`).join("\n\n") || "Drop files to inspect"}</pre>
    </div>
  );
}

export function TransferEtaTool() {
  const [gb, setGb] = useState(10);
  const [mbps, setMbps] = useState(100);
  const eta = useMemo(() => {
    const bits = gb * 8 * 1024;
    const hours = bits / mbps / 3600;
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m at ${mbps} Mbps (${(gb * 1024 / (mbps / 8) / 60).toFixed(0)} min theoretical)`;
  }, [gb, mbps]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="Size (GB)"><input className="input" type="number" value={gb} onChange={(e) => setGb(+e.target.value)} /></Field>
        <Field label="Speed (Mbps)"><input className="input" type="number" value={mbps} onChange={(e) => setMbps(+e.target.value)} /></Field>
      </div>
      <span className="badge">ETA: {eta}</span>
    </div>
  );
}

export function LineEndingsTool() {
  const [text, setText] = useState("line1\r\nline2\nline3\rline4");
  const analysis = useMemo(() => {
    const crlf = (text.match(/\r\n/g) ?? []).length;
    const lf = (text.match(/(?<!\r)\n/g) ?? []).length;
    const cr = (text.match(/\r(?!\n)/g) ?? []).length;
    const bom = text.charCodeAt(0) === 0xfeff;
    return { crlf, lf, cr, bom };
  }, [text]);
  const [mode, setMode] = useState<"lf" | "crlf">("lf");
  const converted = useMemo(() => {
    const norm = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    return mode === "lf" ? norm : norm.replace(/\n/g, "\r\n");
  }, [text, mode]);
  return (
    <div className="stack">
      <div className="row">
        <span className="badge">CRLF: {analysis.crlf}</span>
        <span className="badge">LF: {analysis.lf}</span>
        <span className="badge">CR: {analysis.cr}</span>
        {analysis.bom && <span className="badge">BOM detected</span>}
      </div>
      <DualIO input={text} setInput={setText} output={converted} rows={
        <div className="seg">
          <button type="button" className={mode === "lf" ? "on" : ""} onClick={() => setMode("lf")}>→ LF</button>
          <button type="button" className={mode === "crlf" ? "on" : ""} onClick={() => setMode("crlf")}>→ CRLF</button>
        </div>
      } />
    </div>
  );
}

export function SafeAreaTool() {
  const [inset, setInset] = useState(44);
  return (
    <div className="stack">
      <Field label="Inset px"><input className="input" type="number" value={inset} onChange={(e) => setInset(+e.target.value)} /></Field>
      <div style={{ position: "relative", height: 400, background: "var(--bg-panel)", borderRadius: 16, border: "1px solid var(--border)", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: inset, left: inset, right: inset, bottom: inset, border: "2px dashed var(--accent)", borderRadius: 8, display: "grid", placeItems: "center", color: "var(--text-muted)" }}>Safe content area</div>
        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 120, height: inset, background: "#000", borderRadius: "0 0 12px 12px" }} />
      </div>
    </div>
  );
}

function simulateColorblind(r: number, g: number, b: number, type: string) {
  if (type === "protan") return [0.567 * r + 0.433 * g, 0.558 * r + 0.442 * g, 0];
  if (type === "deutan") return [0.625 * r + 0.375 * g, 0.7 * r + 0.3 * g, 0];
  if (type === "tritan") return [0.95 * r + 0.05 * g, 0, 0.433 * g + 0.567 * b];
  return [r, g, b];
}

export function ColorblindTool() {
  const [type, setType] = useState("protan");
  const imgRef = useRef<HTMLImageElement | null>(null);
  const outRef = useRef<HTMLCanvasElement>(null);
  const apply = (img: HTMLImageElement) => {
    const c = outRef.current;
    if (!c) return;
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < data.data.length; i += 4) {
      const [nr, ng, nb] = simulateColorblind(data.data[i], data.data[i + 1], data.data[i + 2], type);
      data.data[i] = nr; data.data[i + 1] = ng; data.data[i + 2] = nb;
    }
    ctx.putImageData(data, 0, 0);
  };
  const onFile = (f: File) => {
    const img = new Image();
    const url = URL.createObjectURL(f);
    img.onload = () => { imgRef.current = img; apply(img); URL.revokeObjectURL(url); };
    img.src = url;
  };
  useEffect(() => { if (imgRef.current) apply(imgRef.current); }, [type]);
  return (
    <div className="stack">
      <div className="seg">
        {["normal", "protan", "deutan", "tritan"].map((t) => (
          <button key={t} type="button" className={type === t ? "on" : ""} onClick={() => setType(t)}>{t}</button>
        ))}
      </div>
      <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      <canvas ref={outRef} style={{ maxWidth: "100%", borderRadius: 8 }} />
    </div>
  );
}

export function FocusTimerTool() {
  const [mins, setMins] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [run, setRun] = useState(false);
  const [full, setFull] = useState(false);
  useEffect(() => {
    if (!run || left <= 0) return;
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [run, left]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const body = (
    <div className="stack" style={{ alignItems: "center", justifyContent: "center", minHeight: full ? "100vh" : 200 }}>
      <div style={{ fontSize: full ? "6rem" : "3rem", fontFamily: "var(--mono)" }}>{mm}:{ss}</div>
      <div className="row">
        <Button type="button" variant="primary" onClick={() => { setLeft(mins * 60); setRun((r) => !r); }}>{run ? "Pause" : "Start"}</Button>
        <Button type="button" onClick={() => { setRun(false); setLeft(mins * 60); }}>Reset</Button>
        <Button type="button" variant="ghost" onClick={() => setFull((f) => !f)}>{full ? "Exit fullscreen" : "Fullscreen"}</Button>
      </div>
      {!full && <Field label="Minutes"><input className="input" type="number" value={mins} onChange={(e) => { setMins(+e.target.value); setLeft(+e.target.value * 60); }} /></Field>}
    </div>
  );
  if (full) return <div className="fullscreen-tool" style={{ background: "var(--bg)", display: "grid", placeItems: "center" }}>{body}</div>;
  return body;
}
