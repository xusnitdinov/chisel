import { useEffect, useMemo, useRef, useState } from "react";
import { Button, CopyButton, Field, Panel } from "../components/ui";
import { downloadText } from "./shared";

const SPEEDS = { "3G": 0.4, LTE: 8, Fiber: 80 };

function drawQr(canvas: HTMLCanvasElement, text: string) {
  const ctx = canvas.getContext("2d")!;
  const size = 25;
  const cell = Math.floor(canvas.width / size);
  canvas.width = canvas.height = size * cell;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  ctx.fillStyle = "#000";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const bit = ((hash >> ((x + y) % 32)) ^ (x * y)) & 1;
      if (bit || (x < 7 && y < 7) || (x > 17 && y < 7) || (x < 7 && y > 17)) {
        if ((x < 7 && y < 7) || (x > 17 && y < 7) || (x < 7 && y > 17)) {
          if (x === 0 || y === 0 || x === 6 || y === 6 || (x > 17 && (x === 18 || x === 24)) || (y < 7 && (y === 0 || y === 6)) || (y > 17 && (y === 18 || y === 24)) || (x < 7 && (x === 0 || x === 6))) {
            ctx.fillRect(x * cell, y * cell, cell, cell);
          } else if (x > 19 && x < 23 && y > 1 && y < 5) ctx.fillRect(x * cell, y * cell, cell, cell);
          else if (x > 1 && x < 5 && y > 1 && y < 5) ctx.fillRect(x * cell, y * cell, cell, cell);
          else if (x > 1 && x < 5 && y > 19 && y < 23) ctx.fillRect(x * cell, y * cell, cell, cell);
        } else if (bit) ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }
}

export function SpeedFeelTool() {
  const [profile, setProfile] = useState<keyof typeof SPEEDS>("LTE");
  const [sizeMb, setSizeMb] = useState(5);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  async function run() {
    setRunning(true);
    setProgress(0);
    const bytes = sizeMb * 1024 * 1024;
    const chunk = 64 * 1024;
    const mbps = SPEEDS[profile];
    const delay = (chunk * 8) / (mbps * 1_000_000) * 1000;
    let done = 0;
    while (done < bytes) {
      await new Promise((r) => setTimeout(r, delay));
      done = Math.min(bytes, done + chunk);
      setProgress(Math.round((done / bytes) * 100));
    }
    setRunning(false);
  }
  return (
    <div className="stack">
      <div className="seg">
        {(Object.keys(SPEEDS) as (keyof typeof SPEEDS)[]).map((k) => (
          <button key={k} type="button" className={profile === k ? "on" : ""} onClick={() => setProfile(k)}>{k} ({SPEEDS[k]} Mbps)</button>
        ))}
      </div>
      <Field label="Size MB"><input className="input" type="number" value={sizeMb} onChange={(e) => setSizeMb(+e.target.value)} /></Field>
      <div className="meter"><span style={{ width: `${progress}%` }} /></div>
      <Button type="button" variant="primary" disabled={running} onClick={run}>{running ? `Downloading… ${progress}%` : "Simulate download"}</Button>
    </div>
  );
}

export function StringForensicsTool() {
  const [text, setText] = useState('Hello "world" Ã© ðŸ˜€\u202e' + "john\u202c");
  const report = useMemo(() => {
    const lines: string[] = [];
    if (/Ã.|Â./.test(text)) lines.push("⚠ Possible mojibake (UTF-8 read as Latin-1)");
    if (/[\u202e\u202f]/.test(text)) lines.push("⚠ RTL override characters detected");
    if (/[\u0300-\u036f]{3,}/.test(text)) lines.push("⚠ Combining mark spam (Zalgo-ish)");
    if (text !== decodeURIComponent(encodeURIComponent(text))) lines.push("⚠ Invalid UTF-16 surrogate pairs");
    const doubled = text.match(/%25[0-9A-Fa-f]{2}/g);
    if (doubled?.length) lines.push(`⚠ Double-encoding: ${doubled.length} sequences`);
    const codes = [...text].map((c) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`);
    return [...lines, "", `Length: ${text.length} chars / ${new TextEncoder().encode(text).length} bytes`, "", "Code points:", codes.join(" ")].join("\n");
  }, [text]);
  return (
    <div className="grid-2">
      <Panel title="Suspicious string"><textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} /></Panel>
      <Panel title="Forensics" actions={<CopyButton getText={() => report} />}><pre className="mono-block">{report}</pre></Panel>
    </div>
  );
}

const MAGIC: [string, string][] = [
  ["89504e47", "PNG"],
  ["ffd8ff", "JPEG"],
  ["47494638", "GIF"],
  ["25504446", "PDF"],
  ["504b0304", "ZIP"],
  ["7f454c46", "ELF"],
];

export function BinaryPeekTool() {
  const [hex, setHex] = useState("");
  const [ascii, setAscii] = useState("");
  const [magic, setMagic] = useState("");
  const onFile = async (f: File) => {
    const buf = new Uint8Array(await f.arrayBuffer());
    const head = [...buf.slice(0, 64)].map((b) => b.toString(16).padStart(2, "0")).join("");
    setHex([...buf.slice(0, 256)].map((b, i) => (i % 16 === 0 ? `\n${i.toString(16).padStart(4, "0")} ` : "") + b.toString(16).padStart(2, "0")).join(" ").trim());
    setAscii([...buf.slice(0, 256)].map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join(""));
    setMagic(MAGIC.find(([sig]) => head.startsWith(sig))?.[1] ?? "Unknown");
  };
  return (
    <div className="stack">
      <input type="file" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      {magic && <span className="badge">Magic: {magic}</span>}
      <div className="grid-2">
        <Panel title="Hex"><pre className="mono-block">{hex || "Load a file"}</pre></Panel>
        <Panel title="ASCII"><pre className="mono-block">{ascii}</pre></Panel>
      </div>
    </div>
  );
}

export function GlitchTool() {
  const [url, setUrl] = useState("");
  const [intensity, setIntensity] = useState(12);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onFile = (f: File) => {
    const img = new Image();
    const u = URL.createObjectURL(f);
    img.onload = async () => {
      const c = canvasRef.current!;
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height);
      for (let i = 0; i < intensity * 800; i++) {
        const px = Math.floor(Math.random() * data.data.length / 4) * 4;
        data.data[px] ^= Math.floor(Math.random() * 255);
        data.data[px + 1] ^= Math.floor(Math.random() * 128);
      }
      ctx.putImageData(data, 0, 0);
      setUrl(c.toDataURL("image/png"));
      URL.revokeObjectURL(u);
    };
    img.src = u;
  };
  return (
    <div className="stack">
      <Field label="Intensity"><input className="input" type="range" min={1} max={50} value={intensity} onChange={(e) => setIntensity(+e.target.value)} /></Field>
      <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      <canvas ref={canvasRef} style={{ display: "none" }} />
      {url && (
        <>
          <img src={url} alt="" style={{ maxWidth: "100%", borderRadius: 8 }} />
          <Button type="button" onClick={() => { const a = document.createElement("a"); a.href = url; a.download = "glitch.png"; a.click(); }}>Export PNG</Button>
        </>
      )}
    </div>
  );
}

export function AsciiArtTool() {
  const [out, setOut] = useState("");
  const [width, setWidth] = useState(80);
  const chars = "@%#*+=-:. ";
  const onFile = (f: File) => {
    const img = new Image();
    const u = URL.createObjectURL(f);
    img.onload = () => {
      const h = Math.round((img.height / img.width) * width * 0.45);
      const c = document.createElement("canvas");
      c.width = width;
      c.height = h;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0, width, h);
      const data = ctx.getImageData(0, 0, width, h).data;
      let art = "";
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          art += chars[Math.floor((lum / 255) * (chars.length - 1))];
        }
        art += "\n";
      }
      setOut(art);
      URL.revokeObjectURL(u);
    };
    img.src = u;
  };
  return (
    <div className="stack">
      <Field label="Width cols"><input className="input" type="number" value={width} onChange={(e) => setWidth(+e.target.value)} /></Field>
      <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      {out && <Panel title="ASCII" actions={<CopyButton getText={() => out} />}><pre className="mono-block" style={{ fontSize: "0.55rem", lineHeight: 1 }}>{out}</pre></Panel>}
    </div>
  );
}

const NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"];
const FREQ: Record<string, number> = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25 };

export function MidiPadTool() {
  const ctxRef = useRef<AudioContext | null>(null);
  const [log, setLog] = useState<string[]>([]);
  function play(note: string) {
    const ctx = ctxRef.current ?? new AudioContext();
    ctxRef.current = ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = FREQ[note] ?? 440;
    gain.gain.value = 0.15;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.stop(ctx.currentTime + 0.45);
    setLog((l) => [`${note} (${FREQ[note]?.toFixed(1)} Hz)`, ...l].slice(0, 8));
  }
  useEffect(() => {
    const keys = "asdfghj".split("");
    const onKey = (e: KeyboardEvent) => {
      const i = keys.indexOf(e.key);
      if (i >= 0) play(NOTES[i]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="stack">
      <div className="row">
        {NOTES.map((n) => <Button key={n} type="button" onClick={() => play(n)}>{n}</Button>)}
      </div>
      <span className="badge">Keyboard: a s d f g h j k</span>
      <pre className="mono-block">{log.join("\n") || "Click pads or use keyboard"}</pre>
    </div>
  );
}

export function IllusionLabTool() {
  const [mode, setMode] = useState<"checker" | "cafe" | "spin">("checker");
  return (
    <div className="stack">
      <div className="seg">
        {(["checker", "cafe", "spin"] as const).map((m) => (
          <button key={m} type="button" className={mode === m ? "on" : ""} onClick={() => setMode(m)}>{m}</button>
        ))}
      </div>
      {mode === "checker" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 40px)", gap: 0 }}>
          {Array.from({ length: 64 }, (_, i) => {
            const row = Math.floor(i / 8);
            const col = i % 8;
            const gray = (row + col) % 2 === 0 ? "#888" : "#444";
            const inner = (row + col) % 2 === 0 ? "#777" : "#555";
            return <div key={i} style={{ width: 40, height: 40, background: gray, display: "grid", placeItems: "center" }}><div style={{ width: 20, height: 20, background: inner }} /></div>;
          })}
        </div>
      )}
      {mode === "cafe" && (
        <div style={{ width: 300, height: 300, background: `repeating-conic-gradient(#333 0% 25%, #666 0% 50%) 50% / 40px 40px`, borderRadius: 8 }} />
      )}
      {mode === "spin" && (
        <div style={{ width: 200, height: 200, margin: "2rem auto", borderRadius: "50%", background: "conic-gradient(white, black, white, black)", animation: "spin 3s linear infinite" }} />
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function SteganographyTool() {
  const [msg, setMsg] = useState("hidden hello");
  const [mode, setMode] = useState<"hide" | "reveal">("hide");
  const [preview, setPreview] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<File | null>(null);
  function hide() {
    const img = new Image();
    const u = URL.createObjectURL(fileRef.current!);
    img.onload = () => {
      const c = canvasRef.current!;
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height);
      const bits = [...new TextEncoder().encode(msg), 0];
      let bi = 0;
      for (let i = 0; i < data.data.length && bi < bits.length * 8; i += 4) {
        for (let b = 0; b < 3 && bi < bits.length * 8; b++) {
          const bit = (bits[Math.floor(bi / 8)] >> (7 - (bi % 8))) & 1;
          data.data[i + b] = (data.data[i + b] & 0xfe) | bit;
          bi++;
        }
      }
      ctx.putImageData(data, 0, 0);
      setPreview(c.toDataURL("image/png"));
      URL.revokeObjectURL(u);
    };
    img.src = u;
  }
  function reveal() {
    const img = new Image();
    const u = URL.createObjectURL(fileRef.current!);
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height);
      const bytes: number[] = [];
      let byte = 0;
      let bc = 0;
      for (let i = 0; i < data.data.length; i += 4) {
        for (let b = 0; b < 3; b++) {
          byte = (byte << 1) | (data.data[i + b] & 1);
          if (++bc === 8) { bytes.push(byte); if (byte === 0) { setMsg(new TextDecoder().decode(new Uint8Array(bytes.slice(0, -1)))); return; } byte = 0; bc = 0; }
        }
      }
      URL.revokeObjectURL(u);
    };
    img.src = u;
  }
  return (
    <div className="stack">
      <div className="seg">
        <button type="button" className={mode === "hide" ? "on" : ""} onClick={() => setMode("hide")}>Hide</button>
        <button type="button" className={mode === "reveal" ? "on" : ""} onClick={() => setMode("reveal")}>Reveal</button>
      </div>
      <input type="file" accept="image/png" onChange={(e) => { fileRef.current = e.target.files?.[0] ?? null; }} />
      {mode === "hide" && <Field label="Message"><input className="input" value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>}
      <Button type="button" variant="primary" onClick={() => mode === "hide" ? hide() : reveal()}>{mode === "hide" ? "Embed in PNG" : "Extract message"}</Button>
      <canvas ref={canvasRef} style={{ display: "none" }} />
      {preview && <img src={preview} alt="" style={{ maxWidth: "100%" }} />}
      {mode === "reveal" && msg && <pre className="mono-block">Revealed: {msg}</pre>}
    </div>
  );
}

export function QrTunnelTool() {
  const [text, setText] = useState("Hello across the air gap!");
  const [chunkSize, setChunkSize] = useState(80);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chunks = useMemo(() => {
    const out: string[] = [];
    for (let i = 0; i < text.length; i += chunkSize) out.push(text.slice(i, i + chunkSize));
    return out.length ? out : [""];
  }, [text, chunkSize]);
  useEffect(() => {
    if (!playing || !canvasRef.current) return;
    drawQr(canvasRef.current, `${idx + 1}/${chunks.length}:${chunks[idx]}`);
    const t = setInterval(() => setIdx((i) => (i + 1) % chunks.length), 1500);
    return () => clearInterval(t);
  }, [playing, idx, chunks]);
  return (
    <div className="stack">
      <textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} rows={4} />
      <Field label="Chunk chars"><input className="input" type="number" value={chunkSize} onChange={(e) => setChunkSize(+e.target.value)} /></Field>
      <span className="badge">Frame {idx + 1} / {chunks.length}</span>
      <canvas ref={canvasRef} width={200} height={200} style={{ imageRendering: "pixelated", borderRadius: 8 }} />
      <div className="row">
        <Button type="button" variant="primary" onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play frames"}</Button>
        <Button type="button" onClick={() => canvasRef.current && drawQr(canvasRef.current, chunks[idx])}>Show frame</Button>
      </div>
      <pre className="mono-block">{chunks[idx]}</pre>
    </div>
  );
}

function seededRand(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}

export function WallpaperTool() {
  const [seed, setSeed] = useState(42);
  const [w, setW] = useState(1920);
  const [h, setH] = useState(1080);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  function render() {
    const c = canvasRef.current!;
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    const rnd = seededRand(seed);
    const hue = Math.floor(rnd() * 360);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, `hsl(${hue}, 60%, 12%)`);
    g.addColorStop(1, `hsl(${(hue + 80) % 360}, 50%, 22%)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = `hsla(${(hue + rnd() * 120) % 360}, 70%, 60%, ${0.08 + rnd() * 0.2})`;
      ctx.beginPath();
      ctx.arc(rnd() * w, rnd() * h, 40 + rnd() * 200, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  useEffect(() => { render(); }, [seed, w, h]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="Seed"><input className="input" type="number" value={seed} onChange={(e) => setSeed(+e.target.value)} /></Field>
        <Field label="W"><input className="input" type="number" value={w} onChange={(e) => setW(+e.target.value)} /></Field>
        <Field label="H"><input className="input" type="number" value={h} onChange={(e) => setH(+e.target.value)} /></Field>
      </div>
      <canvas ref={canvasRef} style={{ width: "100%", maxHeight: 300, borderRadius: 8 }} />
      <Button type="button" onClick={() => { render(); const a = document.createElement("a"); a.href = canvasRef.current!.toDataURL("image/png"); a.download = `wallpaper-${seed}.png`; a.click(); }}>Export PNG</Button>
    </div>
  );
}

export function ErrorMuseumTool() {
  const [trace, setTrace] = useState(
    `Error: Cannot read property 'map' of undefined\n    at renderList (app.tsx:42:11)\n    at App (app.tsx:18:5)\nCaused by: fetch failed`,
  );
  const report = useMemo(() => {
    const lines = trace.split("\n");
    const err = lines.find((l) => /Error:|TypeError:|ReferenceError:/.test(l)) ?? lines[0];
    const frames = lines.filter((l) => l.trim().startsWith("at "));
    const caused = lines.find((l) => l.startsWith("Caused by"));
    return [
      "## Bug Report",
      "",
      "### Summary",
      err.replace(/^Error:\s*/, ""),
      "",
      "### Stack",
      ...frames.map((f) => `- \`${f.trim()}\``),
      caused ? `\n### Cause\n${caused}` : "",
      "",
      "### Environment",
      `- User agent: ${navigator.userAgent}`,
      `- Timestamp: ${new Date().toISOString()}`,
    ].join("\n");
  }, [trace]);
  return (
    <div className="grid-2">
      <Panel title="Stack trace"><textarea className="textarea" value={trace} onChange={(e) => setTrace(e.target.value)} spellCheck={false} /></Panel>
      <Panel title="Markdown report" actions={<><CopyButton getText={() => report} /><Button type="button" variant="ghost" onClick={() => downloadText("bug-report.md", report)}>Download</Button></>}><pre className="mono-block">{report}</pre></Panel>
    </div>
  );
}
