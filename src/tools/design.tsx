import { useMemo, useState } from "react";
import { CopyButton, Field, Panel } from "../components/ui";
import { formatBytes } from "./shared";

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: Math.round(h * 60), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function luminance(r: number, g: number, b: number) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrast(a: string, b: string) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const l1 = luminance(A.r, A.g, A.b);
  const l2 = luminance(B.r, B.g, B.b);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return ratio.toFixed(2);
}

export function ColorLabTool() {
  const [hex, setHex] = useState("#c8f542");
  const [fg, setFg] = useState("#0c0d0b");
  const parsed = useMemo(() => {
    try {
      const { r, g, b } = hexToRgb(hex);
      const hsl = rgbToHsl(r, g, b);
      return { r, g, b, hsl, contrast: contrast(hex, fg) };
    } catch {
      return null;
    }
  }, [hex, fg]);
  return (
    <div className="stack">
      <div className="grid-2">
        <Field label="Background"><input className="input" value={hex} onChange={(e) => setHex(e.target.value)} /></Field>
        <Field label="Foreground"><input className="input" value={fg} onChange={(e) => setFg(e.target.value)} /></Field>
      </div>
      <div className="grid-2">
        <div className="color-swatch" style={{ background: hex }} />
        <div className="color-swatch" style={{ background: hex, color: fg, display: "grid", placeItems: "center" }}>Aa</div>
      </div>
      {parsed && (
        <pre className="mono-block">{`RGB: ${parsed.r}, ${parsed.g}, ${parsed.b}\nHSL: ${parsed.hsl.h}°, ${parsed.hsl.s}%, ${parsed.hsl.l}%\nContrast: ${parsed.contrast}:1`}</pre>
      )}
    </div>
  );
}

export function CssUnitsTool() {
  const [px, setPx] = useState(16);
  const [base, setBase] = useState(16);
  const [vw, setVw] = useState(1920);
  const out = useMemo(() => {
    const rem = px / base;
    const em = rem;
    const vwu = (px / vw) * 100;
    return `${px}px = ${rem.toFixed(3)}rem\n${px}px = ${em.toFixed(3)}em\n${px}px = ${vwu.toFixed(3)}vw (at ${vw}px viewport)`;
  }, [px, base, vw]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="px"><input className="input" type="number" value={px} onChange={(e) => setPx(+e.target.value)} /></Field>
        <Field label="root px"><input className="input" type="number" value={base} onChange={(e) => setBase(+e.target.value)} /></Field>
        <Field label="viewport"><input className="input" type="number" value={vw} onChange={(e) => setVw(+e.target.value)} /></Field>
      </div>
      <pre className="mono-block">{out}</pre>
    </div>
  );
}

export function GradientTool() {
  const [a, setA] = useState("#c8f542");
  const [b, setB] = useState("#5dde8a");
  const [deg, setDeg] = useState(135);
  const css = `linear-gradient(${deg}deg, ${a}, ${b})`;
  return (
    <div className="stack">
      <div className="row">
        <Field label="From"><input className="input" value={a} onChange={(e) => setA(e.target.value)} /></Field>
        <Field label="To"><input className="input" value={b} onChange={(e) => setB(e.target.value)} /></Field>
        <Field label="°"><input className="input" type="number" value={deg} onChange={(e) => setDeg(+e.target.value)} /></Field>
      </div>
      <div className="color-swatch" style={{ height: 120, background: css }} />
      <Panel title="CSS" actions={<CopyButton getText={() => `background: ${css};`} />}><pre className="mono-block">{`background: ${css};`}</pre></Panel>
    </div>
  );
}

export function FlexGridTool() {
  const [mode, setMode] = useState<"flex" | "grid">("flex");
  const [dir, setDir] = useState("row");
  const [justify, setJustify] = useState("center");
  const [align, setAlign] = useState("center");
  const [cols, setCols] = useState(3);
  const [gap, setGap] = useState(8);
  const style = mode === "flex"
    ? { display: "flex", flexDirection: dir as React.CSSProperties["flexDirection"], justifyContent: justify, alignItems: align, gap }
    : { display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap };
  const css = mode === "flex"
    ? `display:flex; flex-direction:${dir}; justify-content:${justify}; align-items:${align}; gap:${gap}px;`
    : `display:grid; grid-template-columns:repeat(${cols},1fr); gap:${gap}px;`;
  return (
    <div className="stack">
      <div className="seg">
        <button type="button" className={mode === "flex" ? "on" : ""} onClick={() => setMode("flex")}>Flex</button>
        <button type="button" className={mode === "grid" ? "on" : ""} onClick={() => setMode("grid")}>Grid</button>
      </div>
      {mode === "flex" ? (
        <div className="row">
          <select className="select" value={dir} onChange={(e) => setDir(e.target.value)}><option>row</option><option>column</option></select>
          <select className="select" value={justify} onChange={(e) => setJustify(e.target.value)}>{["flex-start", "center", "space-between", "space-around"].map((v) => <option key={v}>{v}</option>)}</select>
          <select className="select" value={align} onChange={(e) => setAlign(e.target.value)}>{["stretch", "center", "flex-start", "flex-end"].map((v) => <option key={v}>{v}</option>)}</select>
        </div>
      ) : (
        <div className="row">
          <Field label="cols"><input className="input" type="number" min={1} max={6} value={cols} onChange={(e) => setCols(+e.target.value)} /></Field>
          <Field label="gap"><input className="input" type="number" value={gap} onChange={(e) => setGap(+e.target.value)} /></Field>
        </div>
      )}
      <div style={{ ...style, padding: 12, border: "1px solid var(--border)", borderRadius: 8, minHeight: 140 }}>
        {Array.from({ length: mode === "grid" ? cols * 2 : 4 }, (_, i) => (
          <div key={i} style={{ background: "var(--accent-soft)", border: "1px solid var(--border)", borderRadius: 6, padding: "1rem", textAlign: "center" }}>{i + 1}</div>
        ))}
      </div>
      <Panel title="CSS" actions={<CopyButton getText={() => css} />}><pre className="mono-block">{css}</pre></Panel>
    </div>
  );
}

export function ShadowRadiusTool() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(12);
  const [blur, setBlur] = useState(24);
  const [spread, setSpread] = useState(-8);
  const color = "rgba(0,0,0,0.45)";
  const [radius, setRadius] = useState(10);
  const shadow = `${x}px ${y}px ${blur}px ${spread}px ${color}`;
  const css = `box-shadow: ${shadow};\nborder-radius: ${radius}px;`;
  return (
    <div className="stack">
      <div className="row">
        {([["x", x, setX], ["y", y, setY], ["blur", blur, setBlur], ["spread", spread, setSpread], ["radius", radius, setRadius]] as const).map(([l, v, set]) => (
          <Field key={l} label={l}><input className="input" type="number" value={v} onChange={(e) => set(+e.target.value)} /></Field>
        ))}
      </div>
      <div style={{ padding: 40, display: "grid", placeItems: "center" }}>
        <div style={{ width: 160, height: 100, background: "var(--bg-panel)", boxShadow: shadow, borderRadius: radius }} />
      </div>
      <Panel title="CSS" actions={<CopyButton getText={() => css} />}><pre className="mono-block">{css}</pre></Panel>
    </div>
  );
}

export function ImageBase64Tool() {
  const [data, setData] = useState("");
  const [name, setName] = useState("");
  const onFile = (f: File) => {
    setName(`${f.name} (${formatBytes(f.size)})`);
    const r = new FileReader();
    r.onload = () => setData(String(r.result));
    r.readAsDataURL(f);
  };
  return (
    <div className="stack">
      <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      {data && <img src={data} alt="" style={{ maxHeight: 160, borderRadius: 8 }} />}
      {name && <span className="badge">{name}</span>}
      {data && <Panel title="Data URL" actions={<CopyButton getText={() => data} />}><textarea className="textarea" readOnly value={data.slice(0, 2000) + (data.length > 2000 ? "…" : "")} spellCheck={false} /></Panel>}
    </div>
  );
}

export function OgPreviewTool() {
  const [title, setTitle] = useState("Chisel - 100 browser tools");
  const [desc, setDesc] = useState("Compact utilities for devs, designers, and display tinkerers.");
  const [img, setImg] = useState("https://picsum.photos/1200/630");
  return (
    <div className="stack">
      <Field label="Title"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Description"><input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
      <Field label="Image URL"><input className="input" value={img} onChange={(e) => setImg(e.target.value)} /></Field>
      <div className="panel" style={{ maxWidth: 520 }}>
        <img src={img} alt="" style={{ width: "100%", display: "block" }} />
        <div style={{ padding: "0.75rem" }}>
          <div style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>chisel.app</div>
          <div style={{ fontWeight: 600 }}>{title}</div>
          <div style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{desc}</div>
        </div>
      </div>
      <pre className="mono-block">{`<meta property="og:title" content="${title}" />\n<meta property="og:description" content="${desc}" />\n<meta property="og:image" content="${img}" />`}</pre>
    </div>
  );
}

export function SvgFormatTool() {
  const [input, setInput] = useState('<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" fill="#c8f542"/></svg>');
  const [min, setMin] = useState(false);
  const output = useMemo(() => {
    try {
      const doc = new DOMParser().parseFromString(input, "image/svg+xml");
      if (doc.querySelector("parsererror")) throw new Error("Invalid SVG");
      const ser = new XMLSerializer().serializeToString(doc.documentElement);
      if (min) return ser.replace(/>\s+</g, "><").replace(/\s+/g, " ").trim();
      return ser.replace(/></g, ">\n<");
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, min]);
  return (
    <div className="stack">
      <div className="seg">
        <button type="button" className={!min ? "on" : ""} onClick={() => setMin(false)}>Pretty</button>
        <button type="button" className={min ? "on" : ""} onClick={() => setMin(true)}>Minify</button>
      </div>
      <div className="grid-2">
        <Panel title="SVG"><textarea className="textarea" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} /></Panel>
        <Panel title="Output" actions={<CopyButton getText={() => output} />}><textarea className="textarea" readOnly value={output} spellCheck={false} /></Panel>
      </div>
      <div dangerouslySetInnerHTML={{ __html: input }} />
    </div>
  );
}

export function TypeScaleTool() {
  const [base, setBase] = useState(16);
  const [ratio, setRatio] = useState(1.25);
  const steps = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const size = base * ratio ** i;
    return { step: i, size: +size.toFixed(2), rem: +(size / 16).toFixed(3) };
  }), [base, ratio]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="Base px"><input className="input" type="number" value={base} onChange={(e) => setBase(+e.target.value)} /></Field>
        <Field label="Ratio"><input className="input" type="number" step={0.05} value={ratio} onChange={(e) => setRatio(+e.target.value)} /></Field>
      </div>
      {steps.map((s) => (
        <div key={s.step} style={{ fontSize: s.size, lineHeight: 1.2 }}>Step {s.step} - {s.size}px / {s.rem}rem</div>
      ))}
    </div>
  );
}

export function AspectRatioTool() {
  const [w, setW] = useState(1920);
  const [ratio, setRatio] = useState("16:9");
  const out = useMemo(() => {
    const [a, b] = ratio.split(":").map(Number);
    if (!a || !b) return "Invalid ratio";
    const h = Math.round((w * b) / a);
    return `Width ${w} → height ${h}\nHeight ${w} at ${ratio} → width ${Math.round((w * a) / b)}`;
  }, [w, ratio]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="Width"><input className="input" type="number" value={w} onChange={(e) => setW(+e.target.value)} /></Field>
        <Field label="Ratio"><input className="input" value={ratio} onChange={(e) => setRatio(e.target.value)} placeholder="16:9" /></Field>
      </div>
      <pre className="mono-block">{out}</pre>
      <div style={{ width: 200, aspectRatio: ratio.replace(":", " / "), background: "var(--accent-soft)", borderRadius: 8 }} />
    </div>
  );
}

export function PaletteImageTool() {
  const [colors, setColors] = useState<string[]>([]);
  const onFile = (f: File) => {
    const img = new Image();
    const url = URL.createObjectURL(f);
    img.onload = () => {
      const c = document.createElement("canvas");
      const size = 64;
      c.width = c.height = size;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;
      const map = new Map<string, number>();
      for (let i = 0; i < data.length; i += 16) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const key = `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
        map.set(key, (map.get(key) ?? 0) + 1);
      }
      setColors([...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k]) => k));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };
  return (
    <div className="stack">
      <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      <div className="row">
        {colors.map((c) => <div key={c} className="color-swatch" style={{ width: 72, background: c }} title={c} />)}
      </div>
      {colors.length > 0 && <pre className="mono-block">{colors.join("\n")}</pre>}
    </div>
  );
}

export function ClampCalcTool() {
  const [min, setMin] = useState(14);
  const [pref, setPref] = useState(2.5);
  const [max, setMax] = useState(24);
  const [vmin] = useState(320);
  const [vmax] = useState(1200);
  const css = useMemo(() => {
    const slope = ((max - min) / (vmax - vmin)) * 100;
    const intercept = min - (slope * vmin) / 100;
    return `clamp(${min}px, ${intercept.toFixed(2)}px + ${slope.toFixed(2)}vw, ${max}px)`;
  }, [min, max, vmin, vmax]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="min px"><input className="input" type="number" value={min} onChange={(e) => setMin(+e.target.value)} /></Field>
        <Field label="pref vw"><input className="input" type="number" step={0.1} value={pref} onChange={(e) => setPref(+e.target.value)} /></Field>
        <Field label="max px"><input className="input" type="number" value={max} onChange={(e) => setMax(+e.target.value)} /></Field>
      </div>
      <div style={{ fontSize: css, padding: "1rem", border: "1px solid var(--border)", borderRadius: 8 }}>Fluid type sample</div>
      <Panel title="CSS" actions={<CopyButton getText={() => `font-size: ${css};`} />}><pre className="mono-block">{`font-size: ${css};`}</pre></Panel>
    </div>
  );
}
