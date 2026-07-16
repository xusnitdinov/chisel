import { useMemo, useState } from "react";
import { load as yamlLoad, dump as yamlDump } from "js-yaml";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { CopyButton, Field, Panel, SaveBar } from "../components/ui";
import { DualIO, useSavedDraft } from "./shared";

function jsonPath(obj: unknown, path: string): unknown {
  if (!path || path === "$") return obj;
  const parts = path.replace(/^\$\.?/, "").split(/\.|\[|\]/).filter(Boolean);
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = /^\d+$/.test(p) ? (cur as unknown[])[+p] : (cur as Record<string, unknown>)[p];
  }
  return cur;
}

function diffLines(a: string, b: string) {
  const al = a.split("\n");
  const bl = b.split("\n");
  const max = Math.max(al.length, bl.length);
  const out: string[] = [];
  for (let i = 0; i < max; i++) {
    const x = al[i];
    const y = bl[i];
    if (x === y) out.push(`  ${x ?? ""}`);
    else {
      if (x !== undefined) out.push(`- ${x}`);
      if (y !== undefined) out.push(`+ ${y}`);
    }
  }
  return out.join("\n");
}

function formatXml(xml: string, min = false) {
  const doc = new DOMParser().parseFromString(xml, "text/xml");
  if (doc.querySelector("parsererror")) throw new Error("Invalid XML");
  const ser = new XMLSerializer().serializeToString(doc.documentElement);
  if (min) return ser.replace(/>\s+</g, "><").trim();
  let pad = 0;
  return ser
    .replace(/(>)(<)(\/*)/g, "$1\n$2$3")
    .split("\n")
    .map((line) => {
      if (line.match(/^<\/\w/)) pad = Math.max(0, pad - 1);
      const indented = `${"  ".repeat(pad)}${line}`;
      if (line.match(/^<\w[^>]*[^/]>/) && !line.includes("</")) pad++;
      return indented;
    })
    .join("\n");
}

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (c !== "\r") cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function csvToJson(text: string) {
  const rows = parseCsv(text.trim());
  if (!rows.length) return [];
  const headers = rows[0];
  return rows.slice(1).map((r) =>
    Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ""])),
  );
}

function jsonToCsv(data: unknown) {
  if (!Array.isArray(data) || !data.length) throw new Error("JSON must be a non-empty array");
  const keys = [...new Set(data.flatMap((o) => Object.keys(o as object)))];
  const esc = (v: unknown) => {
    const s = String(v ?? "");
    return s.includes(",") || s.includes('"') || s.includes("\n")
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  return [keys.join(","), ...data.map((o) => keys.map((k) => esc((o as Record<string, unknown>)[k])).join(","))].join("\n");
}

function parseToml(text: string): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  let section = root;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const sec = line.match(/^\[([^\]]+)\]$/);
    if (sec) {
      section = root;
      for (const part of sec[1].split(".")) {
        if (!(part in section)) section[part] = {};
        section = section[part] as Record<string, unknown>;
      }
      continue;
    }
    const kv = line.match(/^([^=]+)=(.*)$/);
    if (!kv) continue;
    const key = kv[1].trim();
    let val: unknown = kv[2].trim();
    if (val === "true") val = true;
    else if (val === "false") val = false;
    else if (/^-?\d+(\.\d+)?$/.test(val as string)) val = Number(val);
    else if ((val as string).startsWith('"')) val = (val as string).slice(1, -1);
    else if ((val as string).startsWith("[")) {
      try {
        val = JSON.parse((val as string).replace(/'/g, '"'));
      } catch {
        val = (val as string).slice(1, -1).split(",").map((s) => s.trim().replace(/^"|"$/g, ""));
      }
    }
    section[key] = val;
  }
  return root;
}

function toToml(obj: Record<string, unknown>, prefix = ""): string {
  const lines: string[] = [];
  const tables: [string, Record<string, unknown>][] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === "object" && !Array.isArray(v)) tables.push([prefix ? `${prefix}.${k}` : k, v as Record<string, unknown>]);
    else if (Array.isArray(v)) lines.push(`${k} = ${JSON.stringify(v)}`);
    else if (typeof v === "string") lines.push(`${k} = "${v}"`);
    else lines.push(`${k} = ${v}`);
  }
  let out = lines.join("\n");
  for (const [name, tbl] of tables) {
    out += (out ? "\n" : "") + `[${name}]\n` + toToml(tbl, name);
  }
  return out;
}

function formatSql(sql: string) {
  const kw = /\b(SELECT|FROM|WHERE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP BY|ORDER BY|HAVING|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ALTER|DROP|AND|OR|LIMIT|OFFSET|AS|DISTINCT|UNION|CASE|WHEN|THEN|ELSE|END)\b/gi;
  return sql
    .replace(/\s+/g, " ")
    .trim()
    .replace(kw, (m) => m.toUpperCase())
    .replace(/\b(SELECT|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER)\b/gi, "\n$&")
    .replace(/\b(FROM|WHERE|GROUP BY|ORDER BY|HAVING|JOIN|LEFT JOIN|RIGHT JOIN|INNER JOIN|SET|VALUES)\b/gi, "\n  $&")
    .replace(/,\s*/g, ",\n  ")
    .trim();
}

function formatGql(q: string) {
  return q
    .replace(/\s+/g, " ")
    .replace(/\{/g, " {\n  ")
    .replace(/\}/g, "\n}")
    .replace(/,\s*/g, ",\n  ")
    .trim();
}

const CASES = {
  camel: (s: string) => s.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()),
  pascal: (s: string) => {
    const c = CASES.camel(s);
    return c.charAt(0).toUpperCase() + c.slice(1);
  },
  snake: (s: string) => s.replace(/([a-z])([A-Z])/g, "$1_$2").replace(/[^a-zA-Z0-9]+/g, "_").toLowerCase(),
  kebab: (s: string) => CASES.snake(s).replace(/_/g, "-"),
  constant: (s: string) => CASES.snake(s).toUpperCase(),
  title: (s: string) => s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()),
  lower: (s: string) => s.toLowerCase(),
  upper: (s: string) => s.toUpperCase(),
};

const INVISIBLE = [
  ["\u200B", "ZWSP"],
  ["\u200C", "ZWNJ"],
  ["\u200D", "ZWJ"],
  ["\uFEFF", "BOM"],
  ["\u00A0", "NBSP"],
  ["\u202E", "RTL override"],
  ["\u2060", "Word joiner"],
];

export function DiffTool() {
  const [a, setA] = useState("alpha\nbeta\ngamma");
  const [b, setB] = useState("alpha\nbeta\ndelta");
  const out = useMemo(() => diffLines(a, b), [a, b]);
  return (
    <div className="stack">
      <div className="grid-2">
        <Panel title="Original"><textarea className="textarea" value={a} onChange={(e) => setA(e.target.value)} spellCheck={false} /></Panel>
        <Panel title="Modified"><textarea className="textarea" value={b} onChange={(e) => setB(e.target.value)} spellCheck={false} /></Panel>
      </div>
      <Panel title="Diff" actions={<CopyButton getText={() => out} />}><pre className="mono-block">{out}</pre></Panel>
    </div>
  );
}

export function JsonLabTool() {
  const draft = useSavedDraft("json", '{\n  "name": "Chisel",\n  "items": [{"id": 1}]\n}');
  const [mode, setMode] = useState<"fmt" | "min" | "path">("fmt");
  const [path, setPath] = useState("$.name");
  const output = useMemo(() => {
    try {
      const parsed = JSON.parse(draft.value);
      if (mode === "fmt") return JSON.stringify(parsed, null, 2);
      if (mode === "min") return JSON.stringify(parsed);
      return JSON.stringify(jsonPath(parsed, path), null, 2);
    } catch (e) {
      return e instanceof Error ? e.message : "Invalid JSON";
    }
  }, [draft.value, mode, path]);
  return (
    <div className="stack">
      <SaveBar onSave={draft.save} onLoad={draft.load} hasSaved={draft.hasSaved} />
      <DualIO
        input={draft.value}
        setInput={draft.setValue}
        output={output}
        rows={
          <div className="row">
            <div className="seg">
              <button type="button" className={mode === "fmt" ? "on" : ""} onClick={() => setMode("fmt")}>Format</button>
              <button type="button" className={mode === "min" ? "on" : ""} onClick={() => setMode("min")}>Minify</button>
              <button type="button" className={mode === "path" ? "on" : ""} onClick={() => setMode("path")}>JSONPath</button>
            </div>
            {mode === "path" && <input className="input" value={path} onChange={(e) => setPath(e.target.value)} placeholder="$.items[0].id" />}
          </div>
        }
      />
    </div>
  );
}

export function YamlJsonTool() {
  const [dir, setDir] = useState<"y2j" | "j2y">("y2j");
  const [input, setInput] = useState("name: Chisel\nitems:\n  - id: 1");
  const output = useMemo(() => {
    try {
      if (dir === "y2j") return JSON.stringify(yamlLoad(input), null, 2);
      return yamlDump(JSON.parse(input), { lineWidth: 120 });
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, dir]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      inputLabel={dir === "y2j" ? "YAML" : "JSON"}
      outputLabel={dir === "y2j" ? "JSON" : "YAML"}
      rows={
        <div className="seg">
          <button type="button" className={dir === "y2j" ? "on" : ""} onClick={() => setDir("y2j")}>YAML → JSON</button>
          <button type="button" className={dir === "j2y" ? "on" : ""} onClick={() => setDir("j2y")}>JSON → YAML</button>
        </div>
      }
    />
  );
}

export function XmlFormatTool() {
  const [min, setMin] = useState(false);
  const [input, setInput] = useState('<root><item id="1">A</item></root>');
  const output = useMemo(() => {
    try {
      return formatXml(input, min);
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, min]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      rows={
        <div className="seg">
          <button type="button" className={!min ? "on" : ""} onClick={() => setMin(false)}>Pretty</button>
          <button type="button" className={min ? "on" : ""} onClick={() => setMin(true)}>Minify</button>
        </div>
      }
    />
  );
}

export function CsvJsonTool() {
  const [dir, setDir] = useState<"c2j" | "j2c">("c2j");
  const [input, setInput] = useState("id,name\n1,Alpha\n2,Beta");
  const output = useMemo(() => {
    try {
      return dir === "c2j" ? JSON.stringify(csvToJson(input), null, 2) : jsonToCsv(JSON.parse(input));
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, dir]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      inputLabel={dir === "c2j" ? "CSV" : "JSON"}
      outputLabel={dir === "c2j" ? "JSON" : "CSV"}
      rows={
        <div className="seg">
          <button type="button" className={dir === "c2j" ? "on" : ""} onClick={() => setDir("c2j")}>CSV → JSON</button>
          <button type="button" className={dir === "j2c" ? "on" : ""} onClick={() => setDir("j2c")}>JSON → CSV</button>
        </div>
      }
    />
  );
}

export function TomlJsonTool() {
  const [dir, setDir] = useState<"t2j" | "j2t">("t2j");
  const [input, setInput] = useState('title = "Chisel"\n[db]\nhost = "localhost"');
  const output = useMemo(() => {
    try {
      if (dir === "t2j") return JSON.stringify(parseToml(input), null, 2);
      return toToml(JSON.parse(input) as Record<string, unknown>);
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, dir]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      inputLabel={dir === "t2j" ? "TOML" : "JSON"}
      outputLabel={dir === "t2j" ? "JSON" : "TOML"}
      rows={
        <div className="seg">
          <button type="button" className={dir === "t2j" ? "on" : ""} onClick={() => setDir("t2j")}>TOML → JSON</button>
          <button type="button" className={dir === "j2t" ? "on" : ""} onClick={() => setDir("j2t")}>JSON → TOML</button>
        </div>
      }
    />
  );
}

export function MarkdownTool() {
  const [md, setMd] = useState("# Chisel\n\n**Bold** and `code`.\n\n- item");
  const html = useMemo(() => DOMPurify.sanitize(marked.parse(md, { async: false }) as string), [md]);
  return (
    <div className="grid-2">
      <Panel title="Markdown"><textarea className="textarea" value={md} onChange={(e) => setMd(e.target.value)} spellCheck={false} /></Panel>
      <Panel title="Preview"><div className="panel-body" dangerouslySetInnerHTML={{ __html: html }} /></Panel>
    </div>
  );
}

export function RegexLabTool() {
  const [pattern, setPattern] = useState("\\b\\w+@\\w+\\.\\w+");
  const [flags, setFlags] = useState("g");
  const [text, setText] = useState("Contact alice@example.com or bob@test.org");
  const [replace, setReplace] = useState("[redacted]");
  const result = useMemo(() => {
    try {
      const re = new RegExp(pattern, flags);
      const matches = [...text.matchAll(new RegExp(pattern, flags.includes("g") ? flags : flags + "g"))];
      const replaced = text.replace(re, replace);
      const groups = matches.map((m, i) => `#${i + 1} "${m[0]}" groups: ${JSON.stringify(m.slice(1))}`).join("\n");
      return `Matches (${matches.length}):\n${groups || "(none)"}\n\nReplace:\n${replaced}`;
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [pattern, flags, text, replace]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="Pattern"><input className="input" value={pattern} onChange={(e) => setPattern(e.target.value)} /></Field>
        <Field label="Flags"><input className="input" style={{ width: 80 }} value={flags} onChange={(e) => setFlags(e.target.value)} /></Field>
        <Field label="Replace"><input className="input" value={replace} onChange={(e) => setReplace(e.target.value)} /></Field>
      </div>
      <DualIO input={text} setInput={setText} output={result} outputLabel="Results" />
    </div>
  );
}

export function SqlFormatTool() {
  const [input, setInput] = useState("select id,name from users where active=1 order by name");
  const output = useMemo(() => {
    try {
      return formatSql(input);
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input]);
  return <DualIO input={input} setInput={setInput} output={output} />;
}

export function GraphqlFormatTool() {
  const [input, setInput] = useState("query { user(id:1) { id name posts { title } } }");
  const output = useMemo(() => formatGql(input), [input]);
  return <DualIO input={input} setInput={setInput} output={output} />;
}

export function CaseConvertTool() {
  const [input, setInput] = useState("hello_world-example");
  const [mode, setMode] = useState<keyof typeof CASES>("camel");
  const output = useMemo(() => CASES[mode](input), [input, mode]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      rows={
        <div className="seg">
          {(Object.keys(CASES) as (keyof typeof CASES)[]).map((k) => (
            <button key={k} type="button" className={mode === k ? "on" : ""} onClick={() => setMode(k)}>{k}</button>
          ))}
        </div>
      }
    />
  );
}

export function LineToolsTool() {
  const [input, setInput] = useState("banana\napple\nbanana\ncherry");
  const [mode, setMode] = useState("sort");
  const output = useMemo(() => {
    const lines = input.split("\n");
    switch (mode) {
      case "sort": return [...lines].sort((a, b) => a.localeCompare(b)).join("\n");
      case "unique": return [...new Set(lines)].join("\n");
      case "reverse": return [...lines].reverse().join("\n");
      case "shuffle": return [...lines].sort(() => Math.random() - 0.5).join("\n");
      case "number": return lines.map((l, i) => `${i + 1}. ${l}`).join("\n");
      default: return input;
    }
  }, [input, mode]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      rows={
        <div className="seg">
          {["sort", "unique", "reverse", "shuffle", "number"].map((m) => (
            <button key={m} type="button" className={mode === m ? "on" : ""} onClick={() => setMode(m)}>{m}</button>
          ))}
        </div>
      }
    />
  );
}

export function EscapeTool() {
  const [mode, setMode] = useState<"js" | "json" | "shell">("js");
  const [dir, setDir] = useState<"esc" | "un">("esc");
  const [input, setInput] = useState('Say "hi"\nline2');
  const output = useMemo(() => {
    try {
      if (dir === "esc") {
        if (mode === "js") return input.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t");
        if (mode === "json") return JSON.stringify(input);
        return input.replace(/'/g, "'\\''").replace(/\n/g, "'\n'");
      }
      if (mode === "json") return JSON.parse(`"${input.replace(/"/g, '\\"')}"`);
      return input.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, mode, dir]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      rows={
        <div className="row">
          <div className="seg">
            {(["js", "json", "shell"] as const).map((m) => (
              <button key={m} type="button" className={mode === m ? "on" : ""} onClick={() => setMode(m)}>{m}</button>
            ))}
          </div>
          <div className="seg">
            <button type="button" className={dir === "esc" ? "on" : ""} onClick={() => setDir("esc")}>Escape</button>
            <button type="button" className={dir === "un" ? "on" : ""} onClick={() => setDir("un")}>Unescape</button>
          </div>
        </div>
      }
    />
  );
}

const FAKE = {
  names: ["Alex Rivera", "Jordan Lee", "Sam Patel", "Casey Kim", "Riley Chen"],
  domains: ["example.com", "mail.test", "acme.io"],
};

export function FakeDataTool() {
  const [count, setCount] = useState(5);
  const [kind, setKind] = useState<"users" | "emails" | "json">("users");
  const output = useMemo(() => {
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
    const rows = Array.from({ length: count }, (_, i) => {
      const name = pick(FAKE.names);
      const slug = name.toLowerCase().replace(/\s+/g, ".");
      if (kind === "emails") return `${slug}${i}@${pick(FAKE.domains)}`;
      return { id: i + 1, name, email: `${slug}@${pick(FAKE.domains)}`, active: Math.random() > 0.3 };
    });
    return kind === "json" ? JSON.stringify(rows, null, 2) : rows.join("\n");
  }, [count, kind]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="Count"><input className="input" type="number" min={1} max={100} value={count} onChange={(e) => setCount(+e.target.value)} /></Field>
        <div className="seg">
          {(["users", "emails", "json"] as const).map((k) => (
            <button key={k} type="button" className={kind === k ? "on" : ""} onClick={() => setKind(k)}>{k}</button>
          ))}
        </div>
      </div>
      <Panel title="Generated" actions={<CopyButton getText={() => output} />}><textarea className="textarea" readOnly value={output} spellCheck={false} /></Panel>
    </div>
  );
}

function parseEnv(text: string) {
  const env: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  return env;
}

export function EnvEditorTool() {
  const draft = useSavedDraft("env-editor", "API_KEY=secret\nDEBUG=true\n# comment");
  const [mode, setMode] = useState<"table" | "redact" | "diff">("table");
  const [other, setOther] = useState("API_KEY=rotated\nDEBUG=false");
  const output = useMemo(() => {
    const env = parseEnv(draft.value);
    if (mode === "table") return Object.entries(env).map(([k, v]) => `${k}=${v}`).join("\n");
    if (mode === "redact") {
      return draft.value.replace(/(KEY|TOKEN|SECRET|PASSWORD)=.+/gi, (m) => m.split("=")[0] + "=***");
    }
    const a = parseEnv(draft.value);
    const b = parseEnv(other);
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])];
    return keys.map((k) => {
      if (a[k] === b[k]) return `  ${k}=${a[k] ?? ""}`;
      return `- ${k}=${a[k] ?? "(missing)"}\n+ ${k}=${b[k] ?? "(missing)"}`;
    }).join("\n");
  }, [draft.value, mode, other]);
  return (
    <div className="stack">
      <SaveBar onSave={draft.save} onLoad={draft.load} hasSaved={draft.hasSaved} />
      <div className="seg">
        {(["table", "redact", "diff"] as const).map((m) => (
          <button key={m} type="button" className={mode === m ? "on" : ""} onClick={() => setMode(m)}>{m}</button>
        ))}
      </div>
      <DualIO input={draft.value} setInput={draft.setValue} output={output} />
      {mode === "diff" && <Panel title="Compare with"><textarea className="textarea" value={other} onChange={(e) => setOther(e.target.value)} spellCheck={false} /></Panel>}
    </div>
  );
}

export function CounterTool() {
  const [text, setText] = useState("The quick brown fox.\nTwo lines.");
  const stats = useMemo(() => {
    const words = (text.match(/\b\w+\b/g) ?? []).length;
    const lines = text ? text.split("\n").length : 0;
    const chars = text.length;
    const bytes = new TextEncoder().encode(text).length;
    const readMin = Math.max(1, Math.ceil(words / 200));
    return { words, lines, chars, bytes, readMin };
  }, [text]);
  return (
    <div className="stack">
      <textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      <div className="row">
        {Object.entries(stats).map(([k, v]) => (
          <span key={k} className="badge">{k}: {v}</span>
        ))}
      </div>
    </div>
  );
}

export function InvisibleCharsTool() {
  const [text, setText] = useState("hello\u200Bworld\u00A0!");
  const revealed = useMemo(() => {
    let out = text;
    for (const [ch, name] of INVISIBLE) out = out.replaceAll(ch, `⟦${name}⟧`);
    const codes = [...text].map((c) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`).join(" ");
    return `${out}\n\nCode points:\n${codes}`;
  }, [text]);
  return <DualIO input={text} setInput={setText} output={revealed} outputLabel="Revealed" />;
}

export function HtmlMdTool() {
  const [dir, setDir] = useState<"h2m" | "m2h">("h2m");
  const [input, setInput] = useState("<h1>Title</h1><p>Text <strong>bold</strong></p>");
  const output = useMemo(() => {
    try {
      if (dir === "h2m") {
        return input
          .replace(/<h1[^>]*>(.*?)<\/h1>/gi, "# $1\n")
          .replace(/<h2[^>]*>(.*?)<\/h2>/gi, "## $1\n")
          .replace(/<strong[^>]*>(.*?)<\/strong>/gi, "**$1**")
          .replace(/<em[^>]*>(.*?)<\/em>/gi, "*$1*")
          .replace(/<a[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/gi, "[$2]($1)")
          .replace(/<p[^>]*>(.*?)<\/p>/gi, "$1\n\n")
          .replace(/<br\s*\/?>/gi, "\n")
          .replace(/<[^>]+>/g, "")
          .trim();
      }
      return (marked.parse(input, { async: false }) as string).replace(/\n/g, "");
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, dir]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      rows={
        <div className="seg">
          <button type="button" className={dir === "h2m" ? "on" : ""} onClick={() => setDir("h2m")}>HTML → MD</button>
          <button type="button" className={dir === "m2h" ? "on" : ""} onClick={() => setDir("m2h")}>MD → HTML</button>
        </div>
      }
    />
  );
}

export function SlugTool() {
  const [input, setInput] = useState("Hello World - Chisel Tools!");
  const output = useMemo(
    () => input.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    [input],
  );
  return <DualIO input={input} setInput={setInput} output={output} />;
}

export function DupeLinesTool() {
  const [input, setInput] = useState("alpha\nbeta\nalpha\ngamma\nbeta\nbeta");
  const output = useMemo(() => {
    const counts = new Map<string, number>();
    for (const l of input.split("\n")) counts.set(l, (counts.get(l) ?? 0) + 1);
    return [...counts.entries()]
      .filter(([, n]) => n > 1)
      .sort((a, b) => b[1] - a[1])
      .map(([line, n]) => `${n}× ${line}`)
      .join("\n") || "(no duplicates)";
  }, [input]);
  return <DualIO input={input} setInput={setInput} output={output} outputLabel="Duplicates" />;
}
