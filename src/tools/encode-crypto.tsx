import { useEffect, useMemo, useState } from "react";
import { decodeJwt } from "jose";
import { Button, CopyButton, Field, Panel, SaveBar } from "../components/ui";
import { bytesToHex, DualIO, formatBytes, sha, useSavedDraft } from "./shared";

export function Base64Tool() {
  const [mode, setMode] = useState<"enc" | "dec">("enc");
  const [input, setInput] = useState("Hello Chisel");
  const output = useMemo(() => {
    try {
      return mode === "enc" ? btoa(unescape(encodeURIComponent(input))) : decodeURIComponent(escape(atob(input)));
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, mode]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      rows={
        <div className="seg">
          <button type="button" className={mode === "enc" ? "on" : ""} onClick={() => setMode("enc")}>Encode</button>
          <button type="button" className={mode === "dec" ? "on" : ""} onClick={() => setMode("dec")}>Decode</button>
        </div>
      }
    />
  );
}

export function UrlEncodeTool() {
  const [mode, setMode] = useState<"enc" | "dec">("enc");
  const [input, setInput] = useState("a b&c=d");
  const output = useMemo(() => {
    try {
      return mode === "enc" ? encodeURIComponent(input) : decodeURIComponent(input);
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, mode]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      rows={
        <div className="seg">
          <button type="button" className={mode === "enc" ? "on" : ""} onClick={() => setMode("enc")}>Encode</button>
          <button type="button" className={mode === "dec" ? "on" : ""} onClick={() => setMode("dec")}>Decode</button>
        </div>
      }
    />
  );
}

export function HtmlEntitiesTool() {
  const [mode, setMode] = useState<"esc" | "un">("esc");
  const [input, setInput] = useState("<div class=\"x\">&</div>");
  const output = useMemo(() => {
    if (mode === "esc") {
      return input
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }
    const doc = new DOMParser().parseFromString(input, "text/html");
    return doc.documentElement.textContent ?? "";
  }, [input, mode]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      rows={
        <div className="seg">
          <button type="button" className={mode === "esc" ? "on" : ""} onClick={() => setMode("esc")}>Escape</button>
          <button type="button" className={mode === "un" ? "on" : ""} onClick={() => setMode("un")}>Unescape</button>
        </div>
      }
    />
  );
}

export function HexTextTool() {
  const [mode, setMode] = useState<"t2h" | "h2t">("t2h");
  const [input, setInput] = useState("Chisel");
  const output = useMemo(() => {
    try {
      if (mode === "t2h") {
        return bytesToHex(new TextEncoder().encode(input));
      }
      const clean = input.replace(/\s+/g, "");
      const bytes = new Uint8Array(clean.match(/.{1,2}/g)!.map((b) => parseInt(b, 16)));
      return new TextDecoder().decode(bytes);
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, mode]);
  return (
    <DualIO
      input={input}
      setInput={setInput}
      output={output}
      rows={
        <div className="seg">
          <button type="button" className={mode === "t2h" ? "on" : ""} onClick={() => setMode("t2h")}>Text → Hex</button>
          <button type="button" className={mode === "h2t" ? "on" : ""} onClick={() => setMode("h2t")}>Hex → Text</button>
        </div>
      }
    />
  );
}

export function HashLabTool() {
  const [input, setInput] = useState("chisel");
  const [out, setOut] = useState("");
  useEffect(() => {
    let alive = true;
    (async () => {
      const [sha1, sha256, sha512] = await Promise.all([
        sha("SHA-1", input),
        sha("SHA-256", input),
        sha("SHA-512", input),
      ]);
      if (!alive) return;
      setOut(`SHA-1\n${sha1}\n\nSHA-256\n${sha256}\n\nSHA-512\n${sha512}`);
    })();
    return () => {
      alive = false;
    };
  }, [input]);
  return (
    <DualIO input={input} setInput={setInput} output={out} outputLabel="Digests" />
  );
}

export function HmacTool() {
  const [input, setInput] = useState("message");
  const [secret, setSecret] = useState("secret");
  const [out, setOut] = useState("");
  useEffect(() => {
    let alive = true;
    (async () => {
      const key = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
      );
      const sig = await crypto.subtle.sign(
        "HMAC",
        key,
        new TextEncoder().encode(input),
      );
      if (alive) setOut(bytesToHex(new Uint8Array(sig)));
    })();
    return () => {
      alive = false;
    };
  }, [input, secret]);
  return (
    <div className="stack">
      <Field label="Secret">
        <input className="input mono" value={secret} onChange={(e) => setSecret(e.target.value)} />
      </Field>
      <DualIO input={input} setInput={setInput} output={out} outputLabel="HMAC-SHA256" />
    </div>
  );
}

export function JwtTool() {
  const draft = useSavedDraft(
    "jwt",
    "eyJhbGciOiJub25lIn0.eyJzdWIiOiJjaGlzZWwiLCJpYXQiOjE3MTAwMDAwMDB9.",
  );
  const decoded = useMemo(() => {
    try {
      const parts = draft.value.trim().split(".");
      const header = JSON.parse(atob(parts[0].replace(/-/g, "+").replace(/_/g, "/")));
      const payload = decodeJwt(draft.value);
      return { header, payload, parts: parts.length };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Invalid JWT" };
    }
  }, [draft.value]);
  return (
    <div className="stack">
      <SaveBar onSave={draft.save} onLoad={draft.load} hasSaved={draft.hasSaved} />
      <Field label="Token">
        <textarea className="textarea" value={draft.value} onChange={(e) => draft.setValue(e.target.value)} />
      </Field>
      <Panel title="Decoded" actions={<CopyButton getText={() => JSON.stringify(decoded, null, 2)} />}>
        <pre className="mono-block">{JSON.stringify(decoded, null, 2)}</pre>
      </Panel>
    </div>
  );
}

function randomId(len: number) {
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return [...bytes].map((b) => alphabet[b % alphabet.length]).join("");
}

export function UuidTool() {
  const [out, setOut] = useState("");
  function generate() {
    const uuid = crypto.randomUUID();
    const nanoid = randomId(21);
    const time = Date.now().toString(16).padStart(12, "0").toUpperCase();
    const rand = randomId(16).toUpperCase();
    const ulid = (time + rand).slice(0, 26);
    setOut(`UUID\n${uuid}\n\nULID-ish\n${ulid}\n\nNanoID\n${nanoid}`);
  }
  useEffect(() => {
    generate();
  }, []);
  return (
    <div className="stack">
      <Button type="button" variant="primary" onClick={generate}>
        Generate
      </Button>
      <Panel title="IDs" actions={<CopyButton getText={() => out} />}>
        <pre className="mono-block">{out}</pre>
      </Panel>
    </div>
  );
}

export function PasswordTool() {
  const [len, setLen] = useState(20);
  const [sets, setSets] = useState({ lower: true, upper: true, digits: true, symbols: true });
  const [out, setOut] = useState("");
  function gen() {
    let alphabet = "";
    if (sets.lower) alphabet += "abcdefghijklmnopqrstuvwxyz";
    if (sets.upper) alphabet += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (sets.digits) alphabet += "0123456789";
    if (sets.symbols) alphabet += "!@#$%^&*()-_=+[]{}";
    if (!alphabet) return setOut("Select at least one charset");
    const bytes = crypto.getRandomValues(new Uint8Array(len));
    setOut([...bytes].map((b) => alphabet[b % alphabet.length]).join(""));
  }
  useEffect(() => {
    gen();
  }, []);
  return (
    <div className="stack">
      <Field label={`Length: ${len}`}>
        <input
          type="range"
          min={8}
          max={64}
          value={len}
          onChange={(e) => setLen(Number(e.target.value))}
        />
      </Field>
      <div className="row">
        {(
          [
            ["lower", "a-z"],
            ["upper", "A-Z"],
            ["digits", "0-9"],
            ["symbols", "symbols"],
          ] as const
        ).map(([k, label]) => (
          <label key={k} className="badge" style={{ cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={sets[k]}
              onChange={(e) => setSets((s) => ({ ...s, [k]: e.target.checked }))}
            />{" "}
            {label}
          </label>
        ))}
      </div>
      <div className="row">
        <Button type="button" variant="primary" onClick={gen}>
          Generate
        </Button>
        <CopyButton getText={() => out} />
      </div>
      <pre className="mono-block">{out}</pre>
    </div>
  );
}

export function TotpTool() {
  const [secret, setSecret] = useState("JBSWY3DPEHPK3PXP");
  const [code, setCode] = useState("");
  const [left, setLeft] = useState(30);
  useEffect(() => {
    let alive = true;
    async function tick() {
      const period = 30;
      const now = Math.floor(Date.now() / 1000);
      setLeft(period - (now % period));
      try {
        const c = await totp(secret, now);
        if (alive) setCode(c);
      } catch {
        if (alive) setCode("invalid secret");
      }
    }
    tick();
    const id = window.setInterval(tick, 1000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [secret]);
  return (
    <div className="stack">
      <Field label="Base32 secret">
        <input className="input mono" value={secret} onChange={(e) => setSecret(e.target.value)} />
      </Field>
      <div className="row">
        <span className="badge ok" style={{ fontSize: "1.4rem", padding: "0.5rem 0.9rem" }}>
          {code}
        </span>
        <span className="badge">{left}s</span>
        <CopyButton getText={() => code} />
      </div>
    </div>
  );
}

async function totp(secretB32: string, now: number) {
  const key = base32ToBytes(secretB32.replace(/\s+/g, ""));
  const counter = Math.floor(now / 30);
  const buf = new ArrayBuffer(8);
  const view = new DataView(buf);
  view.setUint32(4, counter);
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    key,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, buf));
  const offset = sig[sig.length - 1] & 0xf;
  const bin =
    ((sig[offset] & 0x7f) << 24) |
    ((sig[offset + 1] & 0xff) << 16) |
    ((sig[offset + 2] & 0xff) << 8) |
    (sig[offset + 3] & 0xff);
  return String(bin % 10 ** 6).padStart(6, "0");
}

function base32ToBytes(input: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const c of input.toUpperCase()) {
    const val = alphabet.indexOf(c);
    if (val === -1) continue;
    bits += val.toString(2).padStart(5, "0");
  }
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  return new Uint8Array(bytes);
}

export function FileChecksumTool() {
  const [rows, setRows] = useState<string>("Drop files…");
  return (
    <div className="stack">
      <div
        className="panel"
        style={{ padding: "1.25rem", borderStyle: "dashed" }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={async (e) => {
          e.preventDefault();
          const files = [...e.dataTransfer.files];
          const lines: string[] = [];
          for (const f of files) {
            const buf = await f.arrayBuffer();
            const digest = await crypto.subtle.digest("SHA-256", buf);
            lines.push(
              `${f.name}\nsize  ${formatBytes(f.size)}\nsha256  ${bytesToHex(new Uint8Array(digest))}\n`,
            );
          }
          setRows(lines.join("\n") || "No files");
        }}
      >
        <p className="muted" style={{ margin: 0 }}>
          Drop files here for SHA-256
        </p>
      </div>
      <Panel title="Results">
        <pre className="mono-block">{rows}</pre>
      </Panel>
    </div>
  );
}

export function PemDecoderTool() {
  const [pem, setPem] = useState("-----BEGIN PUBLIC KEY-----\nMFkwEwYH...\n-----END PUBLIC KEY-----");
  const info = useMemo(() => {
    const blocks = [...pem.matchAll(/-----BEGIN ([^-]+)-----([A-Za-z0-9+/=\s]+)-----END \1-----/g)];
    return blocks.map((b) => ({
      type: b[1],
      length: b[2].replace(/\s+/g, "").length,
    }));
  }, [pem]);
  return (
    <div className="stack">
      <Field label="PEM">
        <textarea className="textarea" value={pem} onChange={(e) => setPem(e.target.value)} />
      </Field>
      <Panel title="Blocks">
        <pre className="mono-block">{JSON.stringify(info, null, 2)}</pre>
      </Panel>
    </div>
  );
}

export function SecretRedactorTool() {
  const draft = useSavedDraft(
    "secret-redactor",
    'Authorization: Bearer sk-live-abc123xyz\nOPENAI_API_KEY=sk-proj-hello\npassword=supersecret',
  );
  const output = useMemo(() => redact(draft.value), [draft.value]);
  return (
    <div className="stack">
      <SaveBar onSave={draft.save} onLoad={draft.load} hasSaved={draft.hasSaved} />
      <DualIO input={draft.value} setInput={draft.setValue} output={output} />
    </div>
  );
}

function redact(text: string) {
  return text
    .replace(/(sk-[A-Za-z0-9_-]{8,})/g, "sk-••••••••")
    .replace(/(Bearer\s+)[A-Za-z0-9._\-]+/gi, "$1••••••••")
    .replace(/((?:api[_-]?key|token|password|secret)\s*[=:]\s*)([^\s]+)/gi, "$1••••••••")
    .replace(/(ghp_|github_pat_)[A-Za-z0-9_]+/g, "$1••••••••");
}
