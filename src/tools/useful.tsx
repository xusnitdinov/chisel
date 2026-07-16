import { useMemo, useState } from "react";
import { load as yamlLoad } from "js-yaml";
import { Button, CopyButton, Field, Panel } from "../components/ui";
import { downloadText } from "./shared";

/* ---------- JSON ---------- */

export function JsonMinifyTool() {
  const [input, setInput] = useState('{\n  "hello": "world",\n  "n": 1\n}');
  const [mode, setMode] = useState<"min" | "pretty">("pretty");
  const out = useMemo(() => {
    try {
      const v = JSON.parse(input);
      return mode === "min" ? JSON.stringify(v) : JSON.stringify(v, null, 2);
    } catch (e) {
      return e instanceof Error ? e.message : "Invalid JSON";
    }
  }, [input, mode]);
  return (
    <div className="stack">
      <div className="seg">
        <button type="button" className={mode === "pretty" ? "on" : ""} onClick={() => setMode("pretty")}>Beautify</button>
        <button type="button" className={mode === "min" ? "on" : ""} onClick={() => setMode("min")}>Minify</button>
      </div>
      <Field label="JSON"><textarea className="textarea" value={input} onChange={(e) => setInput(e.target.value)} /></Field>
      <Panel title="Output" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

function flatten(obj: unknown, prefix = "", acc: Record<string, unknown> = {}) {
  if (obj !== null && typeof obj === "object" && !Array.isArray(obj)) {
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
      flatten(v, prefix ? `${prefix}.${k}` : k, acc);
    }
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => flatten(v, `${prefix}[${i}]`, acc));
  } else {
    acc[prefix || "(root)"] = obj;
  }
  return acc;
}

export function JsonFlattenTool() {
  const [input, setInput] = useState('{"user":{"name":"Ada","tags":["dev","ai"]}}');
  const out = useMemo(() => {
    try {
      return JSON.stringify(flatten(JSON.parse(input)), null, 2);
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input]);
  return (
    <div className="stack">
      <Field label="Nested JSON"><textarea className="textarea" value={input} onChange={(e) => setInput(e.target.value)} /></Field>
      <Panel title="Flat paths" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

function diffJson(a: unknown, b: unknown, path = "$"): string[] {
  const lines: string[] = [];
  if (JSON.stringify(a) === JSON.stringify(b)) return lines;
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b) || a === null || b === null || typeof a !== "object") {
    lines.push(`${path}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`);
    return lines;
  }
  const ak = Object.keys(a as object);
  const bk = Object.keys(b as object);
  for (const k of new Set([...ak, ...bk])) {
    const p = `${path}.${k}`;
    if (!(k in (a as object))) lines.push(`${p}: (missing) → ${JSON.stringify((b as Record<string, unknown>)[k])}`);
    else if (!(k in (b as object))) lines.push(`${p}: ${JSON.stringify((a as Record<string, unknown>)[k])} → (removed)`);
    else lines.push(...diffJson((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], p));
  }
  return lines;
}

export function JsonDiffTool() {
  const [left, setLeft] = useState('{"a":1,"b":{"c":true}}');
  const [right, setRight] = useState('{"a":2,"b":{"c":false},"d":9}');
  const out = useMemo(() => {
    try {
      const lines = diffJson(JSON.parse(left), JSON.parse(right));
      return lines.length ? lines.join("\n") : "No differences";
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [left, right]);
  return (
    <div className="stack">
      <div className="grid-2">
        <Field label="JSON A"><textarea className="textarea" value={left} onChange={(e) => setLeft(e.target.value)} /></Field>
        <Field label="JSON B"><textarea className="textarea" value={right} onChange={(e) => setRight(e.target.value)} /></Field>
      </div>
      <Panel title="Diff" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

/* ---------- Network ---------- */

export function CurlFetchTool() {
  const [curl, setCurl] = useState('curl -X POST https://api.example.com/v1 -H "Content-Type: application/json" -d \'{"ok":true}\'');
  const out = useMemo(() => {
    try {
      const method = curl.match(/-X\s+(\w+)/i)?.[1]?.toUpperCase() ?? (/-d\s| --data/.test(curl) ? "POST" : "GET");
      const url = curl.match(/curl\s+(?:-\S+\s+)*['"]?(https?:\/\/\S+?)['"]?(?:\s|$)/i)?.[1]
        ?? curl.match(/(https?:\/\/\S+)/)?.[1]
        ?? "https://example.com";
      const headers: string[] = [];
      for (const m of curl.matchAll(/-H\s+['"]([^'"]+)['"]/gi)) {
        const [k, ...rest] = m[1].split(":");
        headers.push(`  "${k.trim()}": "${rest.join(":").trim()}"`);
      }
      const body = curl.match(/-d\s+['"](.+?)['"]\s*$/s)?.[1] ?? curl.match(/--data(?:-raw)?\s+['"](.+?)['"]/s)?.[1];
      const opts: string[] = [`method: "${method}"`];
      if (headers.length) opts.push(`headers: {\n${headers.join(",\n")}\n  }`);
      if (body) opts.push(`body: ${/^[\{\[]/.test(body.trim()) ? body : JSON.stringify(body)}`);
      return `fetch("${url}", {\n  ${opts.join(",\n  ")}\n});`;
    } catch {
      return "Could not parse cURL";
    }
  }, [curl]);
  return (
    <div className="stack">
      <Field label="cURL"><textarea className="textarea" value={curl} onChange={(e) => setCurl(e.target.value)} /></Field>
      <Panel title="fetch()" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

const STATUS: Record<number, string> = {
  200: "OK", 201: "Created", 204: "No Content", 301: "Moved Permanently", 302: "Found",
  304: "Not Modified", 307: "Temporary Redirect", 308: "Permanent Redirect",
  400: "Bad Request", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found",
  405: "Method Not Allowed", 409: "Conflict", 422: "Unprocessable Entity", 429: "Too Many Requests",
  500: "Internal Server Error", 502: "Bad Gateway", 503: "Service Unavailable", 504: "Gateway Timeout",
};

export function HttpStatusTool() {
  const [code, setCode] = useState("404");
  const n = +code;
  const name = STATUS[n] ?? "Unknown / uncommon code";
  return (
    <div className="stack">
      <Field label="Status code"><input className="input" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 3))} /></Field>
      <p className="mobile-stat" style={{ fontSize: "1.6rem" }}>{n || "—"} {name}</p>
      <div className="row">
        {Object.keys(STATUS).slice(0, 12).map((c) => (
          <Button key={c} type="button" onClick={() => setCode(c)}>{c}</Button>
        ))}
      </div>
    </div>
  );
}

export function UserAgentTool() {
  const [ua, setUa] = useState(typeof navigator !== "undefined" ? navigator.userAgent : "");
  const info = useMemo(() => {
    const browser =
      /Edg\//.test(ua) ? "Edge" :
      /Chrome\//.test(ua) ? "Chrome" :
      /Firefox\//.test(ua) ? "Firefox" :
      /Safari\//.test(ua) && !/Chrome\//.test(ua) ? "Safari" : "Unknown";
    const os =
      /Windows NT/.test(ua) ? "Windows" :
      /Mac OS X/.test(ua) ? "macOS" :
      /Android/.test(ua) ? "Android" :
      /iPhone|iPad/.test(ua) ? "iOS" :
      /Linux/.test(ua) ? "Linux" : "Unknown";
    const mobile = /Mobile|Android|iPhone/.test(ua);
    const ver = ua.match(/(?:Edg|Chrome|Firefox|Version)\/([\d.]+)/)?.[1] ?? "?";
    return { browser, version: ver, os, mobile };
  }, [ua]);
  return (
    <div className="stack">
      <Field label="User-Agent"><textarea className="textarea" rows={3} value={ua} onChange={(e) => setUa(e.target.value)} /></Field>
      <pre className="code-block">{JSON.stringify(info, null, 2)}</pre>
    </div>
  );
}

export function CookieParserTool() {
  const [raw, setRaw] = useState("session=abc123; theme=dark; Path=/; HttpOnly; Secure");
  const rows = useMemo(() => {
    return raw.split(/;\s*/).filter(Boolean).map((part) => {
      const i = part.indexOf("=");
      if (i < 0) return { name: part, value: "(flag)" };
      return { name: part.slice(0, i), value: part.slice(i + 1) };
    });
  }, [raw]);
  return (
    <div className="stack">
      <Field label="Cookie / Set-Cookie"><textarea className="textarea" rows={3} value={raw} onChange={(e) => setRaw(e.target.value)} /></Field>
      <div className="freq-list">
        {rows.map((r) => (
          <div key={r.name} className="freq-row"><span>{r.name}</span><span>{r.value}</span></div>
        ))}
      </div>
    </div>
  );
}

export function CacheControlTool() {
  const [maxAge, setMaxAge] = useState(3600);
  const [flags, setFlags] = useState({ public: true, private: false, immutable: false, noStore: false, mustRevalidate: false });
  const header = useMemo(() => {
    if (flags.noStore) return "no-store";
    const parts: string[] = [];
    if (flags.public) parts.push("public");
    if (flags.private) parts.push("private");
    parts.push(`max-age=${maxAge}`);
    if (flags.immutable) parts.push("immutable");
    if (flags.mustRevalidate) parts.push("must-revalidate");
    return parts.join(", ");
  }, [maxAge, flags]);
  return (
    <div className="stack">
      <Field label="max-age (seconds)"><input className="input" type="number" value={maxAge} onChange={(e) => setMaxAge(+e.target.value)} /></Field>
      <div className="row">
        {(Object.keys(flags) as (keyof typeof flags)[]).map((k) => (
          <label key={k} className="row" style={{ gap: "0.35rem" }}>
            <input type="checkbox" checked={flags[k]} onChange={() => setFlags((f) => ({ ...f, [k]: !f[k] }))} />
            {k}
          </label>
        ))}
      </div>
      <Panel title="Cache-Control" actions={<CopyButton getText={() => header} />}><pre className="code-block">{header}</pre></Panel>
    </div>
  );
}

export function UrlBuilderTool() {
  const [base, setBase] = useState("https://api.example.com/search");
  const [params, setParams] = useState("q=chisel\npage=1\nsort=new");
  const url = useMemo(() => {
    try {
      const u = new URL(base);
      for (const line of params.split("\n")) {
        const i = line.indexOf("=");
        if (i < 0) continue;
        u.searchParams.set(line.slice(0, i).trim(), line.slice(i + 1).trim());
      }
      return u.toString();
    } catch (e) {
      return e instanceof Error ? e.message : "Invalid URL";
    }
  }, [base, params]);
  return (
    <div className="stack">
      <Field label="Base URL"><input className="input" value={base} onChange={(e) => setBase(e.target.value)} /></Field>
      <Field label="Params (key=value per line)"><textarea className="textarea" rows={4} value={params} onChange={(e) => setParams(e.target.value)} /></Field>
      <Panel title="Result" actions={<CopyButton getText={() => url} />}><pre className="code-block">{url}</pre></Panel>
    </div>
  );
}

const MIMES: Record<string, string> = {
  html: "text/html", css: "text/css", js: "application/javascript", json: "application/json",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml",
  pdf: "application/pdf", zip: "application/zip", wasm: "application/wasm", mp4: "video/mp4",
  woff2: "font/woff2", txt: "text/plain", xml: "application/xml", csv: "text/csv",
};

export function MimeLookupTool() {
  const [ext, setExt] = useState("json");
  const mime = MIMES[ext.replace(/^\./, "").toLowerCase()] ?? "application/octet-stream";
  return (
    <div className="stack">
      <Field label="Extension"><input className="input" value={ext} onChange={(e) => setExt(e.target.value)} /></Field>
      <Panel title="Content-Type" actions={<CopyButton getText={() => mime} />}><pre className="code-block">{mime}</pre></Panel>
      <div className="row">
        {Object.keys(MIMES).slice(0, 10).map((e) => (
          <Button key={e} type="button" onClick={() => setExt(e)}>.{e}</Button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Text ---------- */

export function FindReplaceTool() {
  const [text, setText] = useState("Hello world\nHello Chisel");
  const [find, setFind] = useState("Hello");
  const [repl, setRepl] = useState("Hey");
  const [regex, setRegex] = useState(false);
  const out = useMemo(() => {
    try {
      if (regex) return text.replace(new RegExp(find, "g"), repl);
      return text.split(find).join(repl);
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [text, find, repl, regex]);
  return (
    <div className="stack">
      <Field label="Text"><textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <div className="grid-2">
        <Field label="Find"><input className="input" value={find} onChange={(e) => setFind(e.target.value)} /></Field>
        <Field label="Replace"><input className="input" value={repl} onChange={(e) => setRepl(e.target.value)} /></Field>
      </div>
      <label className="row" style={{ gap: "0.4rem" }}>
        <input type="checkbox" checked={regex} onChange={() => setRegex((v) => !v)} /> Regex mode
      </label>
      <Panel title="Result" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

export function TextSortTool() {
  const [text, setText] = useState("banana\napple\ncherry\napple");
  const [mode, setMode] = useState<"asc" | "desc" | "unique">("asc");
  const out = useMemo(() => {
    let lines = text.split("\n");
    if (mode === "unique") lines = [...new Set(lines)];
    lines = [...lines].sort((a, b) => a.localeCompare(b));
    if (mode === "desc") lines.reverse();
    return lines.join("\n");
  }, [text, mode]);
  return (
    <div className="stack">
      <div className="seg">
        {(["asc", "desc", "unique"] as const).map((m) => (
          <button key={m} type="button" className={mode === m ? "on" : ""} onClick={() => setMode(m)}>{m}</button>
        ))}
      </div>
      <Field label="Lines"><textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <Panel title="Sorted" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

export function ColumnExtractTool() {
  const [text, setText] = useState("name,role,city\nAda,dev,London\nLin,design,Berlin");
  const [idx, setIdx] = useState(0);
  const [sep, setSep] = useState(",");
  const out = useMemo(() => {
    return text.split("\n").map((line) => line.split(sep)[idx]?.trim() ?? "").filter(Boolean).join("\n");
  }, [text, idx, sep]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="Column index (0-based)"><input className="input" type="number" min={0} value={idx} onChange={(e) => setIdx(+e.target.value)} /></Field>
        <Field label="Separator"><input className="input" value={sep} onChange={(e) => setSep(e.target.value)} /></Field>
      </div>
      <Field label="CSV / TSV"><textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <Panel title="Column" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

export function MarkdownTableTool() {
  const [csv, setCsv] = useState("name,role\nAda,dev\nLin,design");
  const md = useMemo(() => {
    const rows = csv.trim().split("\n").map((l) => l.split(",").map((c) => c.trim()));
    if (!rows.length) return "";
    const head = rows[0];
    const sep = head.map(() => "---");
    return [head, sep, ...rows.slice(1)].map((r) => `| ${r.join(" | ")} |`).join("\n");
  }, [csv]);
  return (
    <div className="stack">
      <Field label="CSV"><textarea className="textarea" value={csv} onChange={(e) => setCsv(e.target.value)} /></Field>
      <Panel title="Markdown" actions={<CopyButton getText={() => md} />}><pre className="code-block">{md}</pre></Panel>
    </div>
  );
}

const LOREM = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.";

export function LoremTool() {
  const [n, setN] = useState(2);
  const out = Array.from({ length: Math.min(10, Math.max(1, n)) }, () => LOREM).join("\n\n");
  return (
    <div className="stack">
      <Field label="Paragraphs"><input className="input" type="number" min={1} max={10} value={n} onChange={(e) => setN(+e.target.value)} /></Field>
      <Panel title="Lorem" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

export function NumberFormatTool() {
  const [n, setN] = useState("12345.678");
  const [style, setStyle] = useState<"decimal" | "currency" | "percent">("currency");
  const out = useMemo(() => {
    const v = +n;
    if (!Number.isFinite(v)) return "Invalid number";
    return new Intl.NumberFormat("en-US", {
      style,
      currency: style === "currency" ? "USD" : undefined,
      maximumFractionDigits: 2,
    }).format(style === "percent" ? v / 100 : v);
  }, [n, style]);
  return (
    <div className="stack">
      <Field label="Number"><input className="input" value={n} onChange={(e) => setN(e.target.value)} /></Field>
      <div className="seg">
        {(["decimal", "currency", "percent"] as const).map((s) => (
          <button key={s} type="button" className={style === s ? "on" : ""} onClick={() => setStyle(s)}>{s}</button>
        ))}
      </div>
      <p className="mobile-stat" style={{ fontSize: "1.5rem" }}>{out}</p>
    </div>
  );
}

export function PercentCalcTool() {
  const [x, setX] = useState(15);
  const [y, setY] = useState(200);
  const [from, setFrom] = useState(80);
  const [to, setTo] = useState(100);
  return (
    <div className="stack">
      <Field label="X% of Y">
        <div className="row">
          <input className="input" type="number" value={x} onChange={(e) => setX(+e.target.value)} />
          <span>% of</span>
          <input className="input" type="number" value={y} onChange={(e) => setY(+e.target.value)} />
          <strong>= {(x / 100) * y}</strong>
        </div>
      </Field>
      <Field label="Percent change">
        <div className="row">
          <input className="input" type="number" value={from} onChange={(e) => setFrom(+e.target.value)} />
          <span>→</span>
          <input className="input" type="number" value={to} onChange={(e) => setTo(+e.target.value)} />
          <strong>{from === 0 ? "n/a" : `${(((to - from) / from) * 100).toFixed(2)}%`}</strong>
        </div>
      </Field>
    </div>
  );
}

export function TipSplitTool() {
  const [bill, setBill] = useState(86.5);
  const [tip, setTip] = useState(18);
  const [people, setPeople] = useState(4);
  const tipAmt = bill * (tip / 100);
  const total = bill + tipAmt;
  const each = total / Math.max(1, people);
  return (
    <div className="stack">
      <Field label="Bill"><input className="input" type="number" value={bill} onChange={(e) => setBill(+e.target.value)} /></Field>
      <Field label="Tip %"><input className="input" type="number" value={tip} onChange={(e) => setTip(+e.target.value)} /></Field>
      <Field label="People"><input className="input" type="number" min={1} value={people} onChange={(e) => setPeople(+e.target.value)} /></Field>
      <pre className="code-block">{`Tip: $${tipAmt.toFixed(2)}\nTotal: $${total.toFixed(2)}\nEach: $${each.toFixed(2)}`}</pre>
    </div>
  );
}

export function QuoteWrapTool() {
  const [text, setText] = useState("apple\nbanana\ncherry");
  const [mode, setMode] = useState<"add" | "strip">("add");
  const out = useMemo(() => {
    return text.split("\n").map((l) => {
      if (mode === "add") return `"${l.replace(/"/g, '\\"')}"`;
      return l.replace(/^["']|["']$/g, "");
    }).join("\n");
  }, [text, mode]);
  return (
    <div className="stack">
      <div className="seg">
        <button type="button" className={mode === "add" ? "on" : ""} onClick={() => setMode("add")}>Add quotes</button>
        <button type="button" className={mode === "strip" ? "on" : ""} onClick={() => setMode("strip")}>Strip quotes</button>
      </div>
      <Field label="Lines"><textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <Panel title="Output" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

export function NewlineFixTool() {
  const [text, setText] = useState("line1\r\nline2\r\n\r\nline3\n");
  const [mode, setMode] = useState<"lf" | "crlf" | "trim">("lf");
  const out = useMemo(() => {
    let t = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    if (mode === "trim") t = t.split("\n").filter((l) => l.trim() !== "").join("\n");
    if (mode === "crlf") t = t.replace(/\n/g, "\r\n");
    return t;
  }, [text, mode]);
  return (
    <div className="stack">
      <div className="seg">
        {(["lf", "crlf", "trim"] as const).map((m) => (
          <button key={m} type="button" className={mode === m ? "on" : ""} onClick={() => setMode(m)}>{m.toUpperCase()}</button>
        ))}
      </div>
      <Field label="Input"><textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <Panel title="Output" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

/* ---------- Crypto ---------- */

export function RandomBytesTool() {
  const [n, setN] = useState(16);
  const [fmt, setFmt] = useState<"hex" | "base64">("hex");
  const [out, setOut] = useState("");
  const gen = () => {
    const bytes = new Uint8Array(Math.min(256, Math.max(1, n)));
    crypto.getRandomValues(bytes);
    if (fmt === "hex") setOut([...bytes].map((b) => b.toString(16).padStart(2, "0")).join(""));
    else {
      let s = "";
      bytes.forEach((b) => { s += String.fromCharCode(b); });
      setOut(btoa(s));
    }
  };
  return (
    <div className="stack">
      <Field label="Bytes"><input className="input" type="number" min={1} max={256} value={n} onChange={(e) => setN(+e.target.value)} /></Field>
      <div className="seg">
        <button type="button" className={fmt === "hex" ? "on" : ""} onClick={() => setFmt("hex")}>hex</button>
        <button type="button" className={fmt === "base64" ? "on" : ""} onClick={() => setFmt("base64")}>base64</button>
      </div>
      <Button type="button" variant="primary" onClick={gen}>Generate</Button>
      <Panel title="Output" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out || "—"}</pre></Panel>
    </div>
  );
}

export function HashCompareTool() {
  const [a, setA] = useState("e3b0c44298fc1c149afbf4c8996fb924");
  const [b, setB] = useState("e3b0c44298fc1c149afbf4c8996fb924");
  const match = a.trim().toLowerCase() === b.trim().toLowerCase();
  return (
    <div className="stack">
      <Field label="Hash A"><input className="input" value={a} onChange={(e) => setA(e.target.value)} /></Field>
      <Field label="Hash B"><input className="input" value={b} onChange={(e) => setB(e.target.value)} /></Field>
      <p>{match ? "✓ Match" : "✗ Different"}</p>
    </div>
  );
}

export function EntropyTool() {
  const [pw, setPw] = useState("Chisel-200!");
  const bits = useMemo(() => {
    let pool = 0;
    if (/[a-z]/.test(pw)) pool += 26;
    if (/[A-Z]/.test(pw)) pool += 26;
    if (/\d/.test(pw)) pool += 10;
    if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
    if (!pool || !pw.length) return 0;
    return Math.round(pw.length * Math.log2(pool));
  }, [pw]);
  return (
    <div className="stack">
      <Field label="Password"><input className="input" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
      <p className="mobile-stat" style={{ fontSize: "1.5rem" }}>~{bits} bits</p>
      <p className="faint">{bits < 40 ? "Weak" : bits < 60 ? "Okay" : bits < 80 ? "Strong" : "Excellent"}</p>
    </div>
  );
}

export function PemSanTool() {
  const [pem, setPem] = useState("-----BEGIN CERTIFICATE-----\nMIIC...\nDNS:example.com\nDNS:www.example.com\n-----END CERTIFICATE-----");
  const sans = useMemo(() => {
    const found = [...pem.matchAll(/(?:DNS|IP Address):([^\s,]+)/gi)].map((m) => m[1]);
    const cn = pem.match(/CN=([^,\s/]+)/)?.[1];
    if (cn) found.unshift(cn);
    return [...new Set(found)];
  }, [pem]);
  return (
    <div className="stack">
      <Field label="PEM / cert text"><textarea className="textarea" value={pem} onChange={(e) => setPem(e.target.value)} /></Field>
      <Panel title="Names" actions={<CopyButton getText={() => sans.join("\n")} />}><pre className="code-block">{sans.join("\n") || "No DNS/CN found"}</pre></Panel>
    </div>
  );
}

export function BcryptTimeTool() {
  const [cost, setCost] = useState(12);
  const ms = Math.pow(2, cost - 10) * 40;
  return (
    <div className="stack">
      <Field label="Cost factor"><input className="input" type="number" min={4} max={18} value={cost} onChange={(e) => setCost(+e.target.value)} /></Field>
      <p>~{ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`} per hash (rough desktop estimate)</p>
      <p className="faint">Doubling cost roughly doubles hash time. 10–12 is common for web apps.</p>
    </div>
  );
}

/* ---------- Design ---------- */

export function CssMinifyTool() {
  const [css, setCss] = useState("/* card */\n.card {\n  color: #111;\n  padding: 16px;\n}");
  const out = useMemo(() => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{};:,])\s*/g, "$1").trim(), [css]);
  return (
    <div className="stack">
      <Field label="CSS"><textarea className="textarea" value={css} onChange={(e) => setCss(e.target.value)} /></Field>
      <Panel title="Minified" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

export function BoxShadowTool() {
  const [x, setX] = useState(0);
  const [y, setY] = useState(8);
  const [blur, setBlur] = useState(24);
  const [spread, setSpread] = useState(0);
  const [color, setColor] = useState("rgba(0,0,0,0.18)");
  const css = `${x}px ${y}px ${blur}px ${spread}px ${color}`;
  return (
    <div className="stack">
      <div className="grid-2">
        <Field label="X"><input className="input" type="number" value={x} onChange={(e) => setX(+e.target.value)} /></Field>
        <Field label="Y"><input className="input" type="number" value={y} onChange={(e) => setY(+e.target.value)} /></Field>
        <Field label="Blur"><input className="input" type="number" value={blur} onChange={(e) => setBlur(+e.target.value)} /></Field>
        <Field label="Spread"><input className="input" type="number" value={spread} onChange={(e) => setSpread(+e.target.value)} /></Field>
      </div>
      <Field label="Color"><input className="input" value={color} onChange={(e) => setColor(e.target.value)} /></Field>
      <div style={{ width: 160, height: 100, background: "var(--bg-panel)", boxShadow: css, borderRadius: 12, border: "1px solid var(--border)" }} />
      <Panel title="CSS" actions={<CopyButton getText={() => `box-shadow: ${css};`} />}><pre className="code-block">{`box-shadow: ${css};`}</pre></Panel>
    </div>
  );
}

function luminance(hex: string) {
  const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return 0;
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => {
    const c = parseInt(h, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function ContrastCheckTool() {
  const [fg, setFg] = useState("#171a14");
  const [bg, setBg] = useState("#f3f4f0");
  const ratio = useMemo(() => {
    const L1 = luminance(fg);
    const L2 = luminance(bg);
    const lighter = Math.max(L1, L2);
    const darker = Math.min(L1, L2);
    return (lighter + 0.05) / (darker + 0.05);
  }, [fg, bg]);
  const r = +ratio.toFixed(2);
  return (
    <div className="stack">
      <div className="grid-2">
        <Field label="Text"><input className="input" value={fg} onChange={(e) => setFg(e.target.value)} /></Field>
        <Field label="Background"><input className="input" value={bg} onChange={(e) => setBg(e.target.value)} /></Field>
      </div>
      <div style={{ padding: "1.2rem", borderRadius: 12, background: bg, color: fg, border: "1px solid var(--border)" }}>
        Sample text — contrast {r}:1
      </div>
      <p>AA normal ≥ 4.5: {r >= 4.5 ? "✓" : "✗"} · AAA ≥ 7: {r >= 7 ? "✓" : "✗"}</p>
    </div>
  );
}

export function BorderRadiusTool() {
  const [tl, setTl] = useState(12);
  const [tr, setTr] = useState(12);
  const [br, setBr] = useState(12);
  const [bl, setBl] = useState(12);
  const css = `${tl}px ${tr}px ${br}px ${bl}px`;
  return (
    <div className="stack">
      <div className="grid-2">
        <Field label="Top-left"><input className="input" type="number" value={tl} onChange={(e) => setTl(+e.target.value)} /></Field>
        <Field label="Top-right"><input className="input" type="number" value={tr} onChange={(e) => setTr(+e.target.value)} /></Field>
        <Field label="Bottom-right"><input className="input" type="number" value={br} onChange={(e) => setBr(+e.target.value)} /></Field>
        <Field label="Bottom-left"><input className="input" type="number" value={bl} onChange={(e) => setBl(+e.target.value)} /></Field>
      </div>
      <div style={{ width: 180, height: 110, background: "var(--accent-soft)", border: "2px solid var(--accent)", borderRadius: css }} />
      <Panel title="CSS" actions={<CopyButton getText={() => `border-radius: ${css};`} />}><pre className="code-block">{`border-radius: ${css};`}</pre></Panel>
    </div>
  );
}

export function CssVarsTool() {
  const [css, setCss] = useState(":root {\n  --bg: #111;\n  --accent: #b6e048;\n  --radius: 12px;\n}");
  const vars = useMemo(() => [...css.matchAll(/--([a-zA-Z0-9-_]+)\s*:/g)].map((m) => `--${m[1]}`), [css]);
  return (
    <div className="stack">
      <Field label="CSS"><textarea className="textarea" value={css} onChange={(e) => setCss(e.target.value)} /></Field>
      <Panel title="Variables" actions={<CopyButton getText={() => vars.join("\n")} />}><pre className="code-block">{vars.join("\n") || "None found"}</pre></Panel>
    </div>
  );
}

/* ---------- DevOps ---------- */

export function DockerignoreTool() {
  const text = `node_modules
dist
.git
.env
.env.*
*.log
.DS_Store
coverage
.vscode
.idea`;
  return (
    <div className="stack">
      <Panel title=".dockerignore" actions={<><CopyButton getText={() => text} /><Button type="button" onClick={() => downloadText(".dockerignore", text)}>Download</Button></>}>
        <pre className="code-block">{text}</pre>
      </Panel>
    </div>
  );
}

export function DockerfileTool() {
  const [kind, setKind] = useState<"node" | "static">("node");
  const text = kind === "node"
    ? `FROM node:20-alpine AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\nEXPOSE 80`
    : `FROM nginx:alpine\nCOPY dist /usr/share/nginx/html\nEXPOSE 80\nCMD ["nginx", "-g", "daemon off;"]`;
  return (
    <div className="stack">
      <div className="seg">
        <button type="button" className={kind === "node" ? "on" : ""} onClick={() => setKind("node")}>Node → nginx</button>
        <button type="button" className={kind === "static" ? "on" : ""} onClick={() => setKind("static")}>Static</button>
      </div>
      <Panel title="Dockerfile" actions={<CopyButton getText={() => text} />}><pre className="code-block">{text}</pre></Panel>
    </div>
  );
}

export function NpmScriptsTool() {
  const scripts = `{
  "dev": "vite",
  "build": "tsc -b && vite build",
  "preview": "vite preview",
  "lint": "oxlint",
  "test": "vitest run"
}`;
  return (
    <div className="stack">
      <Panel title="package.json scripts" actions={<CopyButton getText={() => scripts} />}><pre className="code-block">{scripts}</pre></Panel>
    </div>
  );
}

export function EnvDiffTool() {
  const [a, setA] = useState("API_URL=https://a.com\nSECRET=one\nDEBUG=true");
  const [b, setB] = useState("API_URL=https://b.com\nSECRET=one\nNEW=yes");
  const report = useMemo(() => {
    const parse = (s: string) => Object.fromEntries(
      s.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map((l) => {
        const i = l.indexOf("=");
        return [l.slice(0, i), l.slice(i + 1)];
      }),
    );
    const A = parse(a);
    const B = parse(b);
    const keys = new Set([...Object.keys(A), ...Object.keys(B)]);
    const lines: string[] = [];
    for (const k of keys) {
      if (!(k in A)) lines.push(`+ ${k} (only in B)`);
      else if (!(k in B)) lines.push(`- ${k} (only in A)`);
      else if (A[k] !== B[k]) lines.push(`~ ${k}: different values`);
    }
    return lines.join("\n") || "Identical keys/values";
  }, [a, b]);
  return (
    <div className="stack">
      <div className="grid-2">
        <Field label=".env A"><textarea className="textarea" value={a} onChange={(e) => setA(e.target.value)} /></Field>
        <Field label=".env B"><textarea className="textarea" value={b} onChange={(e) => setB(e.target.value)} /></Field>
      </div>
      <pre className="code-block">{report}</pre>
    </div>
  );
}

export function GitLogStatsTool() {
  const [log, setLog] = useState("feat: add tools\nfix: navbar\nchore: deps\nfeat(api): proxy\nAda <a@x.com>\nLin <l@x.com>");
  const stats = useMemo(() => {
    const types: Record<string, number> = {};
    const authors: Record<string, number> = {};
    for (const line of log.split("\n")) {
      const t = line.match(/^(feat|fix|chore|docs|refactor|test|ci|build|perf|style)(\(|:)/)?.[1];
      if (t) types[t] = (types[t] ?? 0) + 1;
      const a = line.match(/^([A-Z][\w .'-]+)\s*</)?.[1];
      if (a) authors[a] = (authors[a] ?? 0) + 1;
    }
    return { types, authors, lines: log.split("\n").filter(Boolean).length };
  }, [log]);
  return (
    <div className="stack">
      <Field label="Paste git log / messages"><textarea className="textarea" value={log} onChange={(e) => setLog(e.target.value)} /></Field>
      <pre className="code-block">{JSON.stringify(stats, null, 2)}</pre>
    </div>
  );
}

/* ---------- Everyday ---------- */

export function UnitConvertTool() {
  const [val, setVal] = useState(1);
  const [from, setFrom] = useState("km");
  const table: Record<string, number> = { m: 1, km: 1000, mi: 1609.34, ft: 0.3048, kg: 1, lb: 0.453592, C: 1, F: 1 };
  const isTemp = from === "C" || from === "F";
  const out = useMemo(() => {
    if (from === "C") return `${val}°C = ${((val * 9) / 5 + 32).toFixed(2)}°F`;
    if (from === "F") return `${val}°F = ${(((val - 32) * 5) / 9).toFixed(2)}°C`;
    const meters = val * (table[from] ?? 1);
    return Object.entries({ m: 1, km: 1000, mi: 1609.34, ft: 0.3048 })
      .map(([u, f]) => `${u}: ${(meters / f).toFixed(4)}`)
      .join("\n");
  }, [val, from]);
  return (
    <div className="stack">
      <div className="row">
        <input className="input" type="number" value={val} onChange={(e) => setVal(+e.target.value)} />
        <select className="select" value={from} onChange={(e) => setFrom(e.target.value)}>
          {(isTemp ? ["C", "F"] : ["m", "km", "mi", "ft", "C", "F"]).map((u) => <option key={u}>{u}</option>)}
        </select>
      </div>
      <pre className="code-block">{out}</pre>
    </div>
  );
}

export function AgeCalcTool() {
  const [dob, setDob] = useState("2000-01-01");
  const out = useMemo(() => {
    const start = new Date(dob);
    const now = new Date();
    if (Number.isNaN(start.getTime())) return "Invalid date";
    let y = now.getFullYear() - start.getFullYear();
    let m = now.getMonth() - start.getMonth();
    let d = now.getDate() - start.getDate();
    if (d < 0) { m -= 1; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (m < 0) { y -= 1; m += 12; }
    return `${y} years, ${m} months, ${d} days`;
  }, [dob]);
  return (
    <div className="stack">
      <Field label="Birth date"><input className="input" type="date" value={dob} onChange={(e) => setDob(e.target.value)} /></Field>
      <p className="mobile-stat" style={{ fontSize: "1.3rem" }}>{out}</p>
    </div>
  );
}

export function WorkdaysTool() {
  const [from, setFrom] = useState("2026-07-01");
  const [to, setTo] = useState("2026-07-16");
  const days = useMemo(() => {
    const a = new Date(from);
    const b = new Date(to);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;
    let n = 0;
    const cur = new Date(a);
    while (cur <= b) {
      const d = cur.getDay();
      if (d !== 0 && d !== 6) n += 1;
      cur.setDate(cur.getDate() + 1);
    }
    return n;
  }, [from, to]);
  return (
    <div className="stack">
      <div className="grid-2">
        <Field label="From"><input className="input" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
        <Field label="To"><input className="input" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
      </div>
      <p><strong>{days}</strong> business days (Mon–Fri)</p>
    </div>
  );
}

export function MeetingZonesTool() {
  const [hour, setHour] = useState(15);
  const zones = [
    { city: "UTC", offset: 0 },
    { city: "New York", offset: -4 },
    { city: "London", offset: 1 },
    { city: "Tashkent", offset: 5 },
    { city: "Tokyo", offset: 9 },
  ];
  return (
    <div className="stack">
      <Field label="UTC hour (0–23)"><input className="input" type="number" min={0} max={23} value={hour} onChange={(e) => setHour(+e.target.value)} /></Field>
      <div className="freq-list">
        {zones.map((z) => {
          const local = ((hour + z.offset) % 24 + 24) % 24;
          return <div key={z.city} className="freq-row"><span>{z.city}</span><span>{String(local).padStart(2, "0")}:00</span></div>;
        })}
      </div>
    </div>
  );
}

export function EpochBatchTool() {
  const [text, setText] = useState("1710000000\n1710000000000\n2024-01-01T00:00:00Z");
  const out = useMemo(() => {
    return text.split("\n").map((line) => {
      const v = line.trim();
      if (!v) return "";
      try {
        if (/^\d+$/.test(v)) {
          const n = +v;
          const d = new Date(v.length <= 10 ? n * 1000 : n);
          return `${v} → ${d.toISOString()}`;
        }
        const d = new Date(v);
        return `${v} → ${Math.floor(d.getTime() / 1000)} (${d.getTime()} ms)`;
      } catch {
        return `${v} → error`;
      }
    }).join("\n");
  }, [text]);
  return (
    <div className="stack">
      <Field label="Timestamps (one per line)"><textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <Panel title="Converted" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

export function LoanCalcTool() {
  const [principal, setPrincipal] = useState(200000);
  const [rate, setRate] = useState(6.5);
  const [years, setYears] = useState(30);
  const payment = useMemo(() => {
    const r = rate / 100 / 12;
    const n = years * 12;
    if (r === 0) return principal / n;
    return (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  }, [principal, rate, years]);
  return (
    <div className="stack">
      <Field label="Principal"><input className="input" type="number" value={principal} onChange={(e) => setPrincipal(+e.target.value)} /></Field>
      <Field label="Annual rate %"><input className="input" type="number" value={rate} onChange={(e) => setRate(+e.target.value)} /></Field>
      <Field label="Years"><input className="input" type="number" value={years} onChange={(e) => setYears(+e.target.value)} /></Field>
      <p>Monthly payment: <strong>${payment.toFixed(2)}</strong></p>
      <p className="faint">Total paid: ${(payment * years * 12).toFixed(2)}</p>
    </div>
  );
}

export function InvoiceMathTool() {
  const [lines, setLines] = useState("Widget,2,19.99\nSetup,1,49");
  const [tax, setTax] = useState(8);
  const math = useMemo(() => {
    const items = lines.split("\n").filter(Boolean).map((l) => {
      const [name, qty, price] = l.split(",");
      return { name, qty: +qty || 0, price: +price || 0 };
    });
    const sub = items.reduce((s, i) => s + i.qty * i.price, 0);
    const taxAmt = sub * (tax / 100);
    return { sub, taxAmt, total: sub + taxAmt, items };
  }, [lines, tax]);
  return (
    <div className="stack">
      <Field label="Lines (name,qty,price)"><textarea className="textarea" rows={4} value={lines} onChange={(e) => setLines(e.target.value)} /></Field>
      <Field label="Tax %"><input className="input" type="number" value={tax} onChange={(e) => setTax(+e.target.value)} /></Field>
      <pre className="code-block">{`Subtotal: $${math.sub.toFixed(2)}\nTax: $${math.taxAmt.toFixed(2)}\nTotal: $${math.total.toFixed(2)}`}</pre>
    </div>
  );
}

export function YamlCheckTool() {
  const [yaml, setYaml] = useState("name: chisel\nversion: 2\nfeatures:\n  - tools\n  - favorites");
  const out = useMemo(() => {
    try {
      const v = yamlLoad(yaml);
      return `✓ Valid YAML\n\n${JSON.stringify(v, null, 2)}`;
    } catch (e) {
      return e instanceof Error ? `✗ ${e.message}` : "Error";
    }
  }, [yaml]);
  return (
    <div className="stack">
      <Field label="YAML"><textarea className="textarea" value={yaml} onChange={(e) => setYaml(e.target.value)} /></Field>
      <pre className="code-block">{out}</pre>
    </div>
  );
}

export function SqlWhereTool() {
  const [filters, setFilters] = useState("status = 'active'\nage > 18\ncountry IN ('US','UK')");
  const [join, setJoin] = useState<"AND" | "OR">("AND");
  const sql = useMemo(() => {
    const parts = filters.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!parts.length) return "";
    return `WHERE ${parts.map((p) => `(${p})`).join(`\n  ${join} `)}`;
  }, [filters, join]);
  return (
    <div className="stack">
      <div className="seg">
        <button type="button" className={join === "AND" ? "on" : ""} onClick={() => setJoin("AND")}>AND</button>
        <button type="button" className={join === "OR" ? "on" : ""} onClick={() => setJoin("OR")}>OR</button>
      </div>
      <Field label="Filters (one per line)"><textarea className="textarea" value={filters} onChange={(e) => setFilters(e.target.value)} /></Field>
      <Panel title="SQL" actions={<CopyButton getText={() => sql} />}><pre className="code-block">{sql}</pre></Panel>
    </div>
  );
}

function ipToInt(ip: string) {
  return ip.split(".").reduce((a, o) => (a << 8) + (+o & 255), 0) >>> 0;
}

export function IpCheckTool() {
  const [ip, setIp] = useState("192.168.1.42");
  const [cidr, setCidr] = useState("192.168.1.0/24");
  const result = useMemo(() => {
    try {
      const [base, bitsStr] = cidr.split("/");
      const bits = +bitsStr;
      if (!Number.isFinite(bits) || bits < 0 || bits > 32) return "Invalid CIDR";
      const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
      const ok = (ipToInt(ip) & mask) === (ipToInt(base) & mask);
      return ok ? `✓ ${ip} is in ${cidr}` : `✗ ${ip} is NOT in ${cidr}`;
    } catch {
      return "Invalid IP/CIDR";
    }
  }, [ip, cidr]);
  return (
    <div className="stack">
      <Field label="IP"><input className="input" value={ip} onChange={(e) => setIp(e.target.value)} /></Field>
      <Field label="CIDR"><input className="input" value={cidr} onChange={(e) => setCidr(e.target.value)} /></Field>
      <p>{result}</p>
    </div>
  );
}

export function RedirectCodesTool() {
  const rows = [
    ["301", "Permanent — SEO transfers, change method to GET allowed"],
    ["302", "Temporary — original URL should stay indexed"],
    ["307", "Temporary — must preserve HTTP method"],
    ["308", "Permanent — must preserve HTTP method"],
  ];
  return (
    <div className="stack">
      <div className="freq-list">
        {rows.map(([c, d]) => (
          <div key={c} className="freq-row"><span><strong>{c}</strong></span><span>{d}</span></div>
        ))}
      </div>
    </div>
  );
}

export function JwtClaimsTool() {
  const [claims, setClaims] = useState('{"sub":"user_1","role":"admin","exp":1893456000}');
  const token = useMemo(() => {
    try {
      const header = btoa(JSON.stringify({ alg: "none", typ: "JWT" })).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
      const payload = btoa(JSON.stringify(JSON.parse(claims))).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
      return `${header}.${payload}.`;
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [claims]);
  return (
    <div className="stack">
      <Field label="Claims JSON"><textarea className="textarea" value={claims} onChange={(e) => setClaims(e.target.value)} /></Field>
      <Panel title="Unsigned JWT" actions={<CopyButton getText={() => token} />}><pre className="code-block">{token}</pre></Panel>
      <p className="faint">Unsigned (alg:none) — for payload shaping only, never for auth.</p>
    </div>
  );
}

export function NanoidTool() {
  const [size, setSize] = useState(12);
  const [ids, setIds] = useState<string[]>([]);
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-";
  const gen = () => {
    const next = Array.from({ length: 8 }, () => {
      const bytes = new Uint8Array(size);
      crypto.getRandomValues(bytes);
      return [...bytes].map((b) => alphabet[b % alphabet.length]).join("");
    });
    setIds(next);
  };
  return (
    <div className="stack">
      <Field label="Length"><input className="input" type="number" min={6} max={64} value={size} onChange={(e) => setSize(+e.target.value)} /></Field>
      <Button type="button" variant="primary" onClick={gen}>Generate 8 IDs</Button>
      <Panel title="IDs" actions={<CopyButton getText={() => ids.join("\n")} />}><pre className="code-block">{ids.join("\n") || "—"}</pre></Panel>
    </div>
  );
}

export function SlugBatchTool() {
  const [text, setText] = useState("Hello World!\nChisel 200 Tools\nJSON Diff Lab");
  const out = useMemo(() => {
    return text.split("\n").map((l) =>
      l.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-"),
    ).join("\n");
  }, [text]);
  return (
    <div className="stack">
      <Field label="Titles"><textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <Panel title="Slugs" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

export function ChromeFlagsTool() {
  const flags = [
    "chrome://flags/#enable-experimental-web-platform-features",
    "chrome://flags/#unsafely-treat-insecure-origin-as-secure",
    "chrome://inspect/#devices",
    "chrome://net-internals/#dns",
    "--disable-web-security (dev only, never production)",
    "--auto-open-devtools-for-tabs",
  ];
  return (
    <div className="stack">
      <Panel title="Useful Chrome debug links" actions={<CopyButton getText={() => flags.join("\n")} />}>
        <pre className="code-block">{flags.join("\n")}</pre>
      </Panel>
    </div>
  );
}
