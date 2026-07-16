import { useMemo, useState } from "react";
import { Button, CopyButton, Field, Panel } from "../components/ui";

function getPath(obj: unknown, path: string): unknown {
  const parts = path.replace(/^\$\.?/, "").split(/\.|\[|\]/).filter(Boolean);
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur == null) return undefined;
    if (Array.isArray(cur) && /^\d+$/.test(p)) cur = cur[+p];
    else if (typeof cur === "object") cur = (cur as Record<string, unknown>)[p];
    else return undefined;
  }
  return cur;
}

export function JsonPathTool() {
  const [json, setJson] = useState('{"users":[{"id":1,"name":"Ada"},{"id":2,"name":"Lin"}]}');
  const [path, setPath] = useState("$.users[0].name");
  const out = useMemo(() => {
    try {
      const v = getPath(JSON.parse(json), path);
      return v === undefined ? "undefined" : JSON.stringify(v, null, 2);
    } catch (e) {
      return String(e);
    }
  }, [json, path]);
  return (
    <div className="stack">
      <Field label="JSON"><textarea className="input" rows={6} value={json} onChange={(e) => setJson(e.target.value)} /></Field>
      <Field label="Path"><input className="input" value={path} onChange={(e) => setPath(e.target.value)} placeholder="$.users[0].name" /></Field>
      <Panel title="Result" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

export function PassAuditTool() {
  const [pw, setPw] = useState("Chisel-120!");
  const report = useMemo(() => {
    const lines: string[] = [];
    let score = 0;
    if (pw.length >= 12) score += 2; else if (pw.length >= 8) score += 1;
    else lines.push("Too short — aim for 12+ chars");
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score += 1; else lines.push("Mix upper + lower case");
    if (/\d/.test(pw)) score += 1; else lines.push("Add digits");
    if (/[^A-Za-z0-9]/.test(pw)) score += 1; else lines.push("Add symbols");
    if (/(.)\1{2,}/.test(pw)) lines.push("Avoid repeated characters");
    if (/password|123456|qwerty/i.test(pw)) lines.push("Contains common weak pattern");
    const entropy = pw.length * Math.log2(/[a-z]/.test(pw) && /[A-Z]/.test(pw) ? 52 : 26);
    lines.unshift(`Score: ${Math.min(5, score)}/5 · ~${Math.round(entropy)} bits`);
    return lines.join("\n");
  }, [pw]);
  return (
    <div className="stack">
      <Field label="Password"><input className="input" type="text" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
      <pre className="code-block">{report}</pre>
    </div>
  );
}

export function WordFreqTool() {
  const [text, setText] = useState("Chisel chisel tools tools tools bench mobile desk");
  const rows = useMemo(() => {
    const map = new Map<string, number>();
    for (const w of text.toLowerCase().match(/[a-z0-9']+/g) ?? []) map.set(w, (map.get(w) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20);
  }, [text]);
  return (
    <div className="stack">
      <Field label="Text"><textarea className="input" rows={5} value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <Panel title="Top words">
        <div className="freq-list">
          {rows.map(([w, n]) => (
            <div key={w} className="freq-row"><span>{w}</span><span>{n}</span></div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

export function PalindromeTool() {
  const [text, setText] = useState("racecar");
  const clean = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  const isPal = clean === [...clean].reverse().join("");
  return (
    <div className="stack">
      <Field label="Text"><input className="input" value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <p>{isPal ? "✓ Palindrome" : "✗ Not a palindrome"}</p>
      <p className="faint">Normalized: {clean || "—"}</p>
    </div>
  );
}

const ROMAN: [string, number][] = [["M",1000],["CM",900],["D",500],["CD",400],["C",100],["XC",90],["L",50],["XL",40],["X",10],["IX",9],["V",5],["IV",4],["I",1]];

export function RomanTool() {
  const [mode, setMode] = useState<"toRoman" | "fromRoman">("toRoman");
  const [input, setInput] = useState("2026");
  const out = useMemo(() => {
    try {
      if (mode === "toRoman") {
        let n = +input;
        if (!Number.isFinite(n) || n <= 0 || n > 3999) return "Use 1–3999";
        let s = "";
        for (const [sym, val] of ROMAN) while (n >= val) { s += sym; n -= val; }
        return s;
      }
      const u = input.toUpperCase();
      let i = 0, n = 0;
      while (i < u.length) {
        const pair = ROMAN.find(([sym]) => u.startsWith(sym, i));
        if (!pair) return "Invalid roman numeral";
        n += pair[1]; i += pair[0].length;
      }
      return String(n);
    } catch { return "Error"; }
  }, [mode, input]);
  return (
    <div className="stack">
      <div className="seg">
        <button type="button" className={mode === "toRoman" ? "on" : ""} onClick={() => setMode("toRoman")}>Arabic → Roman</button>
        <button type="button" className={mode === "fromRoman" ? "on" : ""} onClick={() => setMode("fromRoman")}>Roman → Arabic</button>
      </div>
      <Field label="Input"><input className="input" value={input} onChange={(e) => setInput(e.target.value)} /></Field>
      <Panel title="Output" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

export function LevenshteinTool() {
  const [a, setA] = useState("kitten");
  const [b, setB] = useState("sitting");
  const dist = useMemo(() => {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        );
      }
    }
    return dp[m][n];
  }, [a, b]);
  return (
    <div className="stack">
      <Field label="String A"><input className="input" value={a} onChange={(e) => setA(e.target.value)} /></Field>
      <Field label="String B"><input className="input" value={b} onChange={(e) => setB(e.target.value)} /></Field>
      <p className="faint" style={{ fontSize: "1.4rem", fontWeight: 700 }}>{dist} edits</p>
    </div>
  );
}

const MAGIC: [RegExp, string][] = [
  [/^%PDF/, "application/pdf"],
  [/^PK/, "application/zip"],
  [/^\x89PNG/, "image/png"],
  [/^GIF8/, "image/gif"],
  [/^\xff\xd8\xff/, "image/jpeg"],
  [/^RIFF....WEBP/, "image/webp"],
  [/^\x1f\x8b/, "application/gzip"],
  [/^\{\s*"/, "application/json (text)"],
  [/^<\?xml/, "application/xml"],
];

export function MimeGuessTool() {
  const [hex, setHex] = useState("255044462d");
  const mime = useMemo(() => {
    try {
      const bytes = new Uint8Array(hex.match(/.{1,2}/g)?.map((h) => parseInt(h, 16)) ?? []);
      const head = String.fromCharCode(...bytes.slice(0, 12));
      for (const [re, type] of MAGIC) if (re.test(head)) return type;
      return "application/octet-stream";
    } catch { return "Invalid hex"; }
  }, [hex]);
  return (
    <div className="stack">
      <Field label="First bytes (hex)"><input className="input" value={hex} onChange={(e) => setHex(e.target.value.replace(/[^0-9a-fA-F]/g, ""))} /></Field>
      <Panel title="Guess"><pre className="code-block">{mime}</pre></Panel>
    </div>
  );
}

export function ReadTimeTool() {
  const [text, setText] = useState("Developers read about 200 words per minute on average. Paste an article to estimate read time.");
  const stats = useMemo(() => {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const mins = words / 200;
    return { words, mins: mins < 1 ? `${Math.round(mins * 60)} sec` : `${mins.toFixed(1)} min` };
  }, [text]);
  return (
    <div className="stack">
      <Field label="Text"><textarea className="input" rows={8} value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <p><strong>{stats.words}</strong> words · ~<strong>{stats.mins}</strong> read</p>
    </div>
  );
}

export function DiceRollerTool() {
  const [spec, setSpec] = useState("2d6+3");
  const [log, setLog] = useState<string[]>([]);
  const roll = () => {
    const m = spec.match(/^(\d+)d(\d+)([+-]\d+)?$/i);
    if (!m) { setLog((l) => [`Invalid: ${spec}`, ...l].slice(0, 8)); return; }
    const count = +m[1], sides = +m[2], mod = +(m[3] ?? 0);
    const rolls = Array.from({ length: count }, () => 1 + Math.floor(Math.random() * sides));
    const sum = rolls.reduce((a, b) => a + b, 0) + mod;
    setLog((l) => [`${spec} → [${rolls.join(", ")}]${mod ? ` ${mod > 0 ? "+" : ""}${mod}` : ""} = ${sum}`, ...l].slice(0, 8));
  };
  return (
    <div className="stack">
      <Field label="Dice (e.g. 2d6+3)"><input className="input" value={spec} onChange={(e) => setSpec(e.target.value)} /></Field>
      <Button type="button" variant="primary" onClick={roll}>Roll</Button>
      <pre className="code-block">{log.join("\n") || "No rolls yet"}</pre>
    </div>
  );
}

export function CoinFlipTool() {
  const [flips, setFlips] = useState(0);
  const [heads, setHeads] = useState(0);
  const flip = () => {
    const h = Math.random() < 0.5;
    setFlips((f) => f + 1);
    if (h) setHeads((x) => x + 1);
  };
  const batch = (n: number) => {
    let h = 0;
    for (let i = 0; i < n; i++) if (Math.random() < 0.5) h += 1;
    setFlips((f) => f + n);
    setHeads((x) => x + h);
  };
  const pct = flips ? Math.round((heads / flips) * 100) : 0;
  return (
    <div className="stack">
      <p><strong>{heads}</strong> heads / <strong>{flips - heads}</strong> tails ({pct}% heads)</p>
      <div className="row">
        <Button type="button" variant="primary" onClick={flip}>Flip once</Button>
        <Button type="button" onClick={() => batch(100)}>Flip ×100</Button>
        <Button type="button" onClick={() => { setFlips(0); setHeads(0); }}>Reset</Button>
      </div>
    </div>
  );
}
