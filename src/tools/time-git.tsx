import { useMemo, useState } from "react";
import cronstrue from "cronstrue";
import { Button, CopyButton, Field, Panel } from "../components/ui";
import { DualIO } from "./shared";

function parseTs(v: string) {
  const n = Number(v);
  if (!Number.isNaN(n)) {
    const ms = v.length <= 10 ? n * 1000 : n;
    return new Date(ms);
  }
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) throw new Error("Invalid timestamp or date");
  return d;
}

function semverParts(v: string) {
  const m = v.match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/);
  if (!m) throw new Error("Invalid semver");
  return { major: +m[1], minor: +m[2], patch: +m[3], pre: m[4], build: m[5] };
}

function bump(v: string, part: "major" | "minor" | "patch") {
  const p = semverParts(v);
  if (part === "major") return `${p.major + 1}.0.0`;
  if (part === "minor") return `${p.major}.${p.minor + 1}.0`;
  return `${p.major}.${p.minor}.${p.patch + 1}`;
}

function satisfies(version: string, range: string) {
  const v = semverParts(version);
  const r = range.trim();
  if (r.startsWith("^")) {
    const base = semverParts(r.slice(1));
    return v.major === base.major && (v.minor > base.minor || (v.minor === base.minor && v.patch >= base.patch));
  }
  if (r.startsWith("~")) {
    const base = semverParts(r.slice(1));
    return v.major === base.major && v.minor === base.minor && v.patch >= base.patch;
  }
  return version === r;
}

function decodeUlid(ulid: string) {
  const enc = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  const t = ulid.slice(0, 10).toUpperCase();
  let ms = 0;
  for (const c of t) {
    const i = enc.indexOf(c);
    if (i < 0) throw new Error("Invalid ULID");
    ms = ms * 32 + i;
  }
  return new Date(ms);
}

function nextCronRuns(expr: string, n = 5) {
  const parts = expr.trim().split(/\s+/);
  if (parts.length < 5) throw new Error("Need 5-field cron expression");
  const runs: Date[] = [];
  const start = new Date();
  start.setSeconds(0, 0);
  for (let i = 0; i < 60 * 24 * 365 && runs.length < n; i++) {
    const d = new Date(start.getTime() + i * 60_000);
    const match = [
      d.getMinutes(),
      d.getHours(),
      d.getDate(),
      d.getMonth() + 1,
      d.getDay(),
    ].every((val, idx) => {
      const field = parts[idx];
      if (field === "*") return true;
      return field.split(",").some((p) => {
        if (p.includes("/")) {
          const [, step] = p.split("/");
          return val % Number(step) === 0;
        }
        if (p.includes("-")) {
          const [a, b] = p.split("-").map(Number);
          return val >= a && val <= b;
        }
        return val === Number(p);
      });
    });
    if (match) runs.push(d);
  }
  return runs;
}

function relativePhrase(ms: number) {
  const sec = Math.round(ms / 1000);
  const abs = Math.abs(sec);
  const ago = sec < 0;
  const unit = (n: number, u: string) => `${n} ${u}${n === 1 ? "" : "s"}${ago ? " ago" : " from now"}`;
  if (abs < 60) return unit(abs, "second");
  if (abs < 3600) return unit(Math.round(abs / 60), "minute");
  if (abs < 86400) return unit(Math.round(abs / 3600), "hour");
  return unit(Math.round(abs / 86400), "day");
}

function businessHoursBetween(start: Date, end: Date, dayStart = 9, dayEnd = 17) {
  if (end <= start) return 0;
  let mins = 0;
  const cur = new Date(start);
  while (cur < end) {
    const h = cur.getHours();
    const dow = cur.getDay();
    if (dow > 0 && dow < 6 && h >= dayStart && h < dayEnd) mins++;
    cur.setMinutes(cur.getMinutes() + 1);
  }
  return mins;
}

const TZ = ["UTC", "America/New_York", "America/Los_Angeles", "Europe/London", "Europe/Berlin", "Asia/Tokyo", "Asia/Kolkata", "Australia/Sydney"];

const GITIGNORE_PRESETS: Record<string, string[]> = {
  node: ["node_modules/", "dist/", ".env", "*.log"],
  python: ["__pycache__/", "*.pyc", ".venv/", ".env"],
  rust: ["target/", "Cargo.lock"],
  go: ["bin/", "vendor/", "*.exe"],
  ide: [".idea/", ".vscode/", "*.swp"],
};

export function TimestampTool() {
  const [input, setInput] = useState(String(Math.floor(Date.now() / 1000)));
  const [mode, setMode] = useState<"toDate" | "toUnix">("toDate");
  const output = useMemo(() => {
    try {
      if (mode === "toDate") {
        const d = parseTs(input);
        return `Local: ${d.toLocaleString()}\nUTC: ${d.toUTCString()}\nISO: ${d.toISOString()}\nUnix s: ${Math.floor(d.getTime() / 1000)}\nUnix ms: ${d.getTime()}`;
      }
      const d = new Date(input);
      return `Seconds: ${Math.floor(d.getTime() / 1000)}\nMillis: ${d.getTime()}`;
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, mode]);
  return (
    <div className="stack">
      <div className="row">
        <Button type="button" onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}>Now</Button>
        <div className="seg">
          <button type="button" className={mode === "toDate" ? "on" : ""} onClick={() => setMode("toDate")}>→ Date</button>
          <button type="button" className={mode === "toUnix" ? "on" : ""} onClick={() => setMode("toUnix")}>→ Unix</button>
        </div>
      </div>
      <DualIO input={input} setInput={setInput} output={output} />
    </div>
  );
}

export function TimezoneTool() {
  const [when, setWhen] = useState(new Date().toISOString().slice(0, 16));
  const [zones, setZones] = useState(TZ.join("\n"));
  const output = useMemo(() => {
    try {
      const d = new Date(when);
      return zones.split("\n").filter(Boolean).map((z) => {
        try {
          return `${z.padEnd(22)} ${d.toLocaleString("en-US", { timeZone: z, dateStyle: "medium", timeStyle: "short" })}`;
        } catch {
          return `${z.padEnd(22)} (invalid)`;
        }
      }).join("\n");
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [when, zones]);
  return (
    <div className="stack">
      <Field label="Moment (local)"><input className="input" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} /></Field>
      <DualIO input={zones} setInput={setZones} output={output} inputLabel="Time zones (one per line)" outputLabel="Converted" />
    </div>
  );
}

export function CronTool() {
  const [expr, setExpr] = useState("0 9 * * 1-5");
  const output = useMemo(() => {
    try {
      const human = cronstrue.toString(expr);
      const runs = nextCronRuns(expr).map((d) => d.toLocaleString()).join("\n");
      return `Human: ${human}\n\nNext runs:\n${runs}`;
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [expr]);
  return <DualIO input={expr} setInput={setExpr} output={output} inputLabel="Cron (min hour dom mon dow)" />;
}

export function SemverTool() {
  const [version, setVersion] = useState("1.2.3");
  const [range, setRange] = useState("^1.2.0");
  const [part, setPart] = useState<"major" | "minor" | "patch">("patch");
  const output = useMemo(() => {
    try {
      const p = semverParts(version);
      const ok = satisfies(version, range);
      return `Parsed: ${JSON.stringify(p, null, 2)}\nBump ${part}: ${bump(version, part)}\nRange ${range}: ${ok ? "satisfies" : "does not satisfy"}`;
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [version, range, part]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="Version"><input className="input" value={version} onChange={(e) => setVersion(e.target.value)} /></Field>
        <Field label="Range"><input className="input" value={range} onChange={(e) => setRange(e.target.value)} /></Field>
        <div className="seg">
          {(["major", "minor", "patch"] as const).map((p) => (
            <button key={p} type="button" className={part === p ? "on" : ""} onClick={() => setPart(p)}>{p}</button>
          ))}
        </div>
      </div>
      <Panel title="Analysis" actions={<CopyButton getText={() => output} />}><pre className="mono-block">{output}</pre></Panel>
    </div>
  );
}

export function ChangelogTool() {
  const [log, setLog] = useState(
    "a1b2c3d feat: add keyboard tester\ne4f5g6h fix: dead pixel esc exit\ni7j8k9l docs: update readme",
  );
  const output = useMemo(() => {
    const lines = log.split("\n").filter(Boolean);
    const sections: Record<string, string[]> = { feat: [], fix: [], docs: [], other: [] };
    for (const line of lines) {
      const msg = line.replace(/^[a-f0-9]+\s+/i, "");
      const type = msg.match(/^(\w+):/)?.[1] ?? "other";
      const bucket = sections[type] ?? sections.other;
      bucket.push(`- ${msg.replace(/^\w+:\s*/, "")}`);
    }
    return ["## Unreleased", "", ...Object.entries(sections).filter(([, v]) => v.length).map(([k, v]) => `### ${k}\n${v.join("\n")}`)].join("\n");
  }, [log]);
  return <DualIO input={log} setInput={setLog} output={output} inputLabel="git log --oneline" outputLabel="Changelog" />;
}

export function CommitHelperTool() {
  const [type, setType] = useState("feat");
  const [scope, setScope] = useState("tools");
  const [subject, setSubject] = useState("add registry map");
  const [body, setBody] = useState("");
  const [breaking, setBreaking] = useState(false);
  const msg = useMemo(() => {
    const head = `${type}${scope ? `(${scope})` : ""}${breaking ? "!" : ""}: ${subject}`;
    return body ? `${head}\n\n${body}${breaking ? "\n\nBREAKING CHANGE: describe impact" : ""}` : head;
  }, [type, scope, subject, body, breaking]);
  return (
    <div className="stack">
      <div className="row">
        <Field label="Type">
          <select className="select" value={type} onChange={(e) => setType(e.target.value)}>
            {["feat", "fix", "docs", "style", "refactor", "test", "chore"].map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Scope"><input className="input" value={scope} onChange={(e) => setScope(e.target.value)} /></Field>
      </div>
      <Field label="Subject"><input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
      <Field label="Body"><textarea className="textarea" value={body} onChange={(e) => setBody(e.target.value)} rows={4} /></Field>
      <label className="row"><input type="checkbox" checked={breaking} onChange={(e) => setBreaking(e.target.checked)} /> Breaking change</label>
      <Panel title="Commit message" actions={<CopyButton getText={() => msg} />}><pre className="mono-block">{msg}</pre></Panel>
    </div>
  );
}

export function GitignoreTool() {
  const [selected, setSelected] = useState<string[]>(["node", "ide"]);
  const output = useMemo(() => {
    const lines = new Set<string>();
    for (const k of selected) GITIGNORE_PRESETS[k]?.forEach((l) => lines.add(l));
    return [...lines].join("\n");
  }, [selected]);
  return (
    <div className="stack">
      <div className="row">
        {Object.keys(GITIGNORE_PRESETS).map((k) => (
          <label key={k} className="badge">
            <input type="checkbox" checked={selected.includes(k)} onChange={(e) => setSelected((s) => e.target.checked ? [...s, k] : s.filter((x) => x !== k))} /> {k}
          </label>
        ))}
      </div>
      <Panel title=".gitignore" actions={<CopyButton getText={() => output} />}><textarea className="textarea" readOnly value={output} spellCheck={false} /></Panel>
    </div>
  );
}

export function UlidTimeTool() {
  const [ulid, setUlid] = useState("01ARZ3NDEKTSV4RRFFQ69G5FAV");
  const output = useMemo(() => {
    try {
      const d = decodeUlid(ulid);
      return `Timestamp: ${d.toISOString()}\nLocal: ${d.toLocaleString()}\nAge: ${relativePhrase(Date.now() - d.getTime())}`;
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [ulid]);
  return <DualIO input={ulid} setInput={setUlid} output={output} inputLabel="ULID" />;
}

export function RelativeTimeTool() {
  const [phrase, setPhrase] = useState("3 days ago");
  const [anchor, setAnchor] = useState(() => new Date().toISOString().slice(0, 16));
  const output = useMemo(() => {
    try {
      const m = phrase.trim().match(/^(\d+)\s*(second|minute|hour|day|week|month|year)s?\s*(ago|from now)?$/i);
      if (!m) throw new Error("Use e.g. 3 days ago");
      const n = Number(m[1]);
      const unit = m[2].toLowerCase();
      const mult: Record<string, number> = { second: 1000, minute: 60_000, hour: 3_600_000, day: 86_400_000, week: 604_800_000, month: 2_592_000_000, year: 31_536_000_000 };
      const base = new Date(anchor);
      const delta = n * (mult[unit] ?? 0) * (m[3]?.toLowerCase() === "ago" ? -1 : 1);
      const target = new Date(base.getTime() + delta);
      return `Resolved: ${target.toISOString()}\nLocal: ${target.toLocaleString()}\nDelta: ${relativePhrase(-delta)}`;
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [phrase, anchor]);
  return (
    <div className="stack">
      <Field label="Anchor"><input className="input" type="datetime-local" value={anchor} onChange={(e) => setAnchor(e.target.value)} /></Field>
      <DualIO input={phrase} setInput={setPhrase} output={output} inputLabel="Phrase" />
    </div>
  );
}

export function SlaCalcTool() {
  const [start, setStart] = useState("2026-07-14T09:00");
  const [end, setEnd] = useState("2026-07-16T14:30");
  const [dayStart, setDayStart] = useState(9);
  const [dayEnd, setDayEnd] = useState(17);
  const output = useMemo(() => {
    try {
      const s = new Date(start);
      const e = new Date(end);
      const wall = Math.round((e.getTime() - s.getTime()) / 60_000);
      const biz = businessHoursBetween(s, e, dayStart, dayEnd);
      return `Wall-clock: ${wall} min (${(wall / 60).toFixed(1)} h)\nBusiness (${dayStart}:00-${dayEnd}:00, Mon-Fri): ${biz} min (${(biz / 60).toFixed(1)} h)`;
    } catch (err) {
      return err instanceof Error ? err.message : "Error";
    }
  }, [start, end, dayStart, dayEnd]);
  return (
    <div className="stack">
      <div className="grid-2">
        <Field label="Start"><input className="input" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
        <Field label="End"><input className="input" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} /></Field>
      </div>
      <div className="row">
        <Field label="Day start"><input className="input" type="number" min={0} max={23} value={dayStart} onChange={(e) => setDayStart(+e.target.value)} /></Field>
        <Field label="Day end"><input className="input" type="number" min={1} max={24} value={dayEnd} onChange={(e) => setDayEnd(+e.target.value)} /></Field>
      </div>
      <Panel title="Duration" actions={<CopyButton getText={() => output} />}><pre className="mono-block">{output}</pre></Panel>
    </div>
  );
}
