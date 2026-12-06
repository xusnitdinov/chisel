import { useMemo, useRef, useState } from "react";
import { Button, CopyButton, Field, Panel, SaveBar } from "../components/ui";
import { useSavedDraft } from "./shared";

type Provider = {
  id: string;
  name: string;
  baseUrl: string;
  path: string;
  buildHeaders: (key: string) => Record<string, string>;
};

const PROVIDERS: Provider[] = [
  {
    id: "openai",
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    path: "/models",
    buildHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  {
    id: "anthropic",
    name: "Anthropic",
    baseUrl: "https://api.anthropic.com",
    path: "/v1/models",
    buildHeaders: (key) => ({
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    }),
  },
  {
    id: "gemini",
    name: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    path: "/models",
    buildHeaders: () => ({}),
  },
  {
    id: "groq",
    name: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    path: "/models",
    buildHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    path: "/models",
    buildHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  {
    id: "xai",
    name: "xAI (Grok)",
    baseUrl: "https://api.x.ai/v1",
    path: "/models",
    buildHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
  {
    id: "custom",
    name: "Custom (OpenAI-compatible)",
    baseUrl: "",
    path: "/models",
    buildHeaders: (key) => ({ Authorization: `Bearer ${key}` }),
  },
];

type CheckResult = {
  ok: boolean;
  status: number;
  ms: number;
  summary: string;
  body: string;
};

export function ApiCheckerTool() {
  const draft = useSavedDraft(
    "api-checker",
    JSON.stringify(
      { provider: "openai", key: "", baseUrl: "", path: "/models" },
      null,
      2,
    ),
  );
  const cfg = useMemo(() => {
    try {
      return JSON.parse(draft.value) as {
        provider: string;
        key: string;
        baseUrl: string;
        path: string;
      };
    } catch {
      return { provider: "openai", key: "", baseUrl: "", path: "/models" };
    }
  }, [draft.value]);

  const [key, setKey] = useState("");
  const [providerId, setProviderId] = useState("openai");
  const [baseUrl, setBaseUrl] = useState("https://api.openai.com/v1");
  const [path, setPath] = useState("/models");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [busy, setBusy] = useState(false);

  function syncDraft(next: Partial<typeof cfg> & { key?: string }) {
    const payload = {
      provider: next.provider ?? providerId,
      key: "",
      baseUrl: next.baseUrl ?? baseUrl,
      path: next.path ?? path,
    };
    draft.setValue(JSON.stringify(payload, null, 2));
  }

  async function runCheck() {
    const provider = PROVIDERS.find((p) => p.id === providerId) ?? PROVIDERS[0];
    let url = `${(baseUrl || provider.baseUrl).replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
    if (providerId === "gemini") {
      url += `${url.includes("?") ? "&" : "?"}key=${encodeURIComponent(key)}`;
    }
    setBusy(true);
    setResult(null);
    const started = performance.now();
    try {
      const res = await fetch("/api/proxy", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          url,
          method: "GET",
          headers: {
            Accept: "application/json",
            ...provider.buildHeaders(key),
          },
        }),
      });
      const ms = Math.round(performance.now() - started);
      const data = await res.json();
      const status = data.status ?? res.status;
      const body =
        typeof data.body === "string"
          ? data.body
          : JSON.stringify(data.body ?? data, null, 2);
      const ok = status >= 200 && status < 300;
      setResult({
        ok,
        status,
        ms,
        summary: ok
          ? `Key looks valid - ${status} in ${ms}ms`
          : `Failed - ${status} in ${ms}ms`,
        body: body.slice(0, 8000),
      });
    } catch (e) {
      setResult({
        ok: false,
        status: 0,
        ms: Math.round(performance.now() - started),
        summary: e instanceof Error ? e.message : "Request failed",
        body: "",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      <SaveBar
        onSave={() => {
          syncDraft({});
          draft.save();
        }}
        onLoad={() => {
          draft.load();
          try {
            const p = JSON.parse(draft.value);
            setProviderId(p.provider || "openai");
            setBaseUrl(p.baseUrl || "");
            setPath(p.path || "/models");
          } catch {
            /* ignore */
          }
        }}
        hasSaved={draft.hasSaved}
      />
      <div className="panel" style={{ padding: "0.85rem" }}>
        <p className="muted" style={{ margin: "0 0 0.85rem" }}>
          Keys are sent through a local proxy and never stored. Only test keys you
          own.
        </p>
        <div className="stack">
          <Field label="Provider">
            <select
              className="select"
              value={providerId}
              onChange={(e) => {
                const p = PROVIDERS.find((x) => x.id === e.target.value)!;
                setProviderId(p.id);
                if (p.id !== "custom") {
                  setBaseUrl(p.baseUrl);
                  setPath(p.path);
                }
                syncDraft({
                  provider: p.id,
                  baseUrl: p.id === "custom" ? baseUrl : p.baseUrl,
                  path: p.path,
                });
              }}
            >
              {PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="API key">
            <input
              className="input mono"
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="sk-… / key…"
              autoComplete="off"
            />
          </Field>
          <div className="grid-2">
            <Field label="Base URL">
              <input
                className="input mono"
                value={baseUrl}
                onChange={(e) => {
                  setBaseUrl(e.target.value);
                  syncDraft({ baseUrl: e.target.value });
                }}
              />
            </Field>
            <Field label="Probe path">
              <input
                className="input mono"
                value={path}
                onChange={(e) => {
                  setPath(e.target.value);
                  syncDraft({ path: e.target.value });
                }}
              />
            </Field>
          </div>
          <div className="row">
            <Button
              type="button"
              variant="primary"
              disabled={busy || !key}
              onClick={runCheck}
            >
              {busy ? "Checking…" : "Check API"}
            </Button>
          </div>
        </div>
      </div>
      {result ? (
        <Panel
          title="Result"
          actions={<CopyButton getText={() => result.body} />}
        >
          <div className="row" style={{ marginBottom: "0.75rem" }}>
            <span className={`badge ${result.ok ? "ok" : "bad"}`}>
              {result.summary}
            </span>
            <span className="badge">{result.ms} ms</span>
          </div>
          <pre className="mono-block">{result.body || "No body"}</pre>
        </Panel>
      ) : null}
    </div>
  );
}

export function HttpPlaygroundTool() {
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("https://httpbin.org/get");
  const [headers, setHeaders] = useState('{\n  "Accept": "application/json"\n}');
  const [body, setBody] = useState("");
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    const started = performance.now();
    try {
      let parsed: Record<string, string> = {};
      try {
        parsed = JSON.parse(headers || "{}");
      } catch {
        throw new Error("Headers must be valid JSON");
      }
      const res = await fetch("/api/proxy", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          url,
          method,
          headers: parsed,
          body: ["GET", "HEAD"].includes(method) ? undefined : body,
        }),
      });
      const data = await res.json();
      const ms = Math.round(performance.now() - started);
      setOut(
        JSON.stringify(
          {
            ms,
            status: data.status,
            headers: data.headers,
            body: data.body,
          },
          null,
          2,
        ),
      );
    } catch (e) {
      setOut(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      <div className="row">
        <select
          className="select"
          style={{ width: 120 }}
          value={method}
          onChange={(e) => setMethod(e.target.value)}
        >
          {["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <input
          className="input mono"
          style={{ flex: 1, minWidth: 180 }}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <Button type="button" variant="primary" disabled={busy} onClick={send}>
          {busy ? "Sending…" : "Send"}
        </Button>
      </div>
      <div className="grid-2">
        <Field label="Headers (JSON)">
          <textarea
            className="textarea"
            value={headers}
            onChange={(e) => setHeaders(e.target.value)}
          />
        </Field>
        <Field label="Body">
          <textarea
            className="textarea"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </Field>
      </div>
      <Panel title="Response" actions={<CopyButton getText={() => out} />}>
        <pre className="mono-block">{out || "Send a request to see output"}</pre>
      </Panel>
    </div>
  );
}

export function WebhookInboxTool() {
  const [events, setEvents] = useState<string[]>([]);
  const [payload, setPayload] = useState('{"hello":"world"}');
  return (
    <div className="stack">
      <p className="muted" style={{ margin: 0 }}>
        Local simulator - paste or push sample webhook payloads. For a public
        inbox URL, pair with a tunnel later.
      </p>
      <Field label="Incoming payload">
        <textarea
          className="textarea"
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
        />
      </Field>
      <div className="row">
        <Button
          type="button"
          variant="primary"
          onClick={() =>
            setEvents((e) => [
              `${new Date().toISOString()} ${payload}`,
              ...e,
            ].slice(0, 40))
          }
        >
          Receive payload
        </Button>
        <Button type="button" onClick={() => setEvents([])}>
          Clear log
        </Button>
      </div>
      <Panel title="Inbox">
        <pre className="mono-block">
          {events.length ? events.join("\n\n") : "No events yet"}
        </pre>
      </Panel>
    </div>
  );
}

export function CurlRunnerTool() {
  const [curl, setCurl] = useState(
    `curl https://httpbin.org/post -H "Content-Type: application/json" -d "{\\"ok\\":true}"`,
  );
  const parsed = useMemo(() => parseCurl(curl), [curl]);
  return (
    <div className="stack">
      <Field label="cURL">
        <textarea
          className="textarea"
          value={curl}
          onChange={(e) => setCurl(e.target.value)}
        />
      </Field>
      <Panel title="Parsed" actions={<CopyButton getText={() => JSON.stringify(parsed, null, 2)} />}>
        <pre className="mono-block">{JSON.stringify(parsed, null, 2)}</pre>
      </Panel>
    </div>
  );
}

function parseCurl(input: string) {
  const url = input.match(/https?:\/\/[^\s'\\]+/)?.[0] ?? "";
  const method =
    input.match(/-X\s+(\w+)/i)?.[1]?.toUpperCase() ||
    (/-d\s+|--data/.test(input) ? "POST" : "GET");
  const headers: Record<string, string> = {};
  for (const m of input.matchAll(/-H\s+['"]([^'"]+)['"]/g)) {
    const [k, ...rest] = m[1].split(":");
    headers[k.trim()] = rest.join(":").trim();
  }
  const data =
    input.match(/--data(?:-raw|-binary)?\s+'([^']*)'/)?.[1] ||
    input.match(/--data(?:-raw|-binary)?\s+"([^"]*)"/)?.[1] ||
    input.match(/-d\s+'([^']*)'/)?.[1] ||
    input.match(/-d\s+"([^"]*)"/)?.[1] ||
    "";
  return { method, url, headers, data };
}

export function WebSocketConsoleTool() {
  const [url, setUrl] = useState("wss://echo.websocket.events");
  const [msg, setMsg] = useState("hello");
  const [log, setLog] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "connecting" | "open" | "closed">(
    "idle",
  );
  const wsRef = useRef<WebSocket | null>(null);

  function append(line: string) {
    setLog((l) => [`${new Date().toLocaleTimeString()} ${line}`, ...l].slice(0, 100));
  }

  function connect() {
    try {
      wsRef.current?.close();
      setStatus("connecting");
      append(`connecting → ${url}`);
      const ws = new WebSocket(url);
      wsRef.current = ws;
      ws.onopen = () => {
        setStatus("open");
        append("connected");
      };
      ws.onclose = (e) => {
        setStatus("closed");
        append(`closed (${e.code}${e.reason ? `: ${e.reason}` : ""})`);
      };
      ws.onerror = () => append("error - check URL / network / mixed content");
      ws.onmessage = (e) => append(`← ${String(e.data)}`);
    } catch (e) {
      setStatus("closed");
      append(e instanceof Error ? e.message : "failed to open socket");
    }
  }

  return (
    <div className="stack">
      <div className="row">
        <span
          className={`badge ${status === "open" ? "ok" : status === "connecting" ? "warn" : ""}`}
        >
          {status}
        </span>
      </div>
      <div className="row">
        <input
          className="input mono"
          style={{ flex: 1, minWidth: 180 }}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <Button
          type="button"
          variant="primary"
          disabled={status === "connecting"}
          onClick={connect}
        >
          {status === "connecting" ? "Connecting…" : "Connect"}
        </Button>
        <Button
          type="button"
          onClick={() => {
            wsRef.current?.close();
            wsRef.current = null;
            setStatus("closed");
            append("closed by user");
          }}
        >
          Close
        </Button>
      </div>
      <div className="row">
        <input
          className="input mono"
          style={{ flex: 1, minWidth: 180 }}
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (wsRef.current?.readyState === WebSocket.OPEN) {
                wsRef.current.send(msg);
                append(`→ ${msg}`);
              } else {
                append("not connected - hit Connect first");
              }
            }
          }}
        />
        <Button
          type="button"
          onClick={() => {
            if (wsRef.current?.readyState === WebSocket.OPEN) {
              wsRef.current.send(msg);
              append(`→ ${msg}`);
            } else {
              append("not connected - hit Connect first");
            }
          }}
        >
          Send
        </Button>
      </div>
      <Panel title="Log">
        <pre className="mono-block">{log.join("\n") || "Idle"}</pre>
      </Panel>
    </div>
  );
}

export function SseViewerTool() {
  const [url, setUrl] = useState("https://sse.dev/test");
  const [log, setLog] = useState<string[]>([]);
  const esRef = useRef<EventSource | null>(null);
  return (
    <div className="stack">
      <div className="row">
        <input
          className="input mono"
          style={{ flex: 1 }}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <Button
          type="button"
          variant="primary"
          onClick={() => {
            esRef.current?.close();
            const es = new EventSource(url);
            esRef.current = es;
            es.onmessage = (e) =>
              setLog((l) => [`${e.data}`, ...l].slice(0, 80));
            es.onerror = () =>
              setLog((l) => ["(stream error / CORS / closed)", ...l]);
          }}
        >
          Listen
        </Button>
        <Button
          type="button"
          onClick={() => {
            esRef.current?.close();
            esRef.current = null;
          }}
        >
          Stop
        </Button>
      </div>
      <Panel title="Events">
        <pre className="mono-block">{log.join("\n") || "No events"}</pre>
      </Panel>
    </div>
  );
}

export function OpenApiTryTool() {
  const draft = useSavedDraft(
    "openapi-try",
    '{\n  "openapi": "3.0.0",\n  "paths": {\n    "/health": { "get": { "summary": "Health" } }\n  }\n}',
  );
  const paths = useMemo(() => {
    try {
      const doc = JSON.parse(draft.value);
      return Object.keys(doc.paths || {});
    } catch {
      return [] as string[];
    }
  }, [draft.value]);
  return (
    <div className="stack">
      <SaveBar onSave={draft.save} onLoad={draft.load} hasSaved={draft.hasSaved} />
      <Field label="OpenAPI JSON">
        <textarea
          className="textarea"
          value={draft.value}
          onChange={(e) => draft.setValue(e.target.value)}
        />
      </Field>
      <Panel title="Paths">
        <pre className="mono-block">
          {paths.length ? paths.join("\n") : "No paths found / invalid JSON"}
        </pre>
      </Panel>
    </div>
  );
}

export function RateLimitDecoderTool() {
  const [raw, setRaw] = useState(
    "X-RateLimit-Limit: 60\nX-RateLimit-Remaining: 12\nX-RateLimit-Reset: 1710000000\nRetry-After: 30",
  );
  const decoded = useMemo(() => {
    const lines = raw.split(/\r?\n/).filter(Boolean);
    const map: Record<string, string> = {};
    for (const line of lines) {
      const i = line.indexOf(":");
      if (i === -1) continue;
      map[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
    }
    const reset = Number(map["x-ratelimit-reset"]);
    return {
      limit: map["x-ratelimit-limit"],
      remaining: map["x-ratelimit-remaining"],
      resetUnix: reset || null,
      resetAt: reset
        ? new Date(reset > 1e12 ? reset : reset * 1000).toISOString()
        : null,
      retryAfter: map["retry-after"],
    };
  }, [raw]);
  return (
    <div className="stack">
      <Field label="Headers">
        <textarea className="textarea" value={raw} onChange={(e) => setRaw(e.target.value)} />
      </Field>
      <Panel title="Decoded">
        <pre className="mono-block">{JSON.stringify(decoded, null, 2)}</pre>
      </Panel>
    </div>
  );
}

export function DnsLookupTool() {
  const [domain, setDomain] = useState("example.com");
  const [type, setType] = useState("A");
  const cmd = `dig ${domain} ${type} +short`;
  return (
    <div className="stack">
      <div className="grid-2">
        <Field label="Domain">
          <input className="input" value={domain} onChange={(e) => setDomain(e.target.value)} />
        </Field>
        <Field label="Type">
          <select className="select" value={type} onChange={(e) => setType(e.target.value)}>
            {["A", "AAAA", "CNAME", "MX", "TXT", "NS"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
      </div>
      <Panel title="Query recipe" actions={<CopyButton getText={() => cmd} />}>
        <pre className="mono-block">{cmd}</pre>
        <p className="muted">
          Browser DNS is limited - copy this into a terminal, or wire a resolver API later.
        </p>
      </Panel>
    </div>
  );
}

export function SslCheckerTool() {
  const [pem, setPem] = useState(
    "-----BEGIN CERTIFICATE-----\nMIIB...\n-----END CERTIFICATE-----",
  );
  const info = useMemo(() => {
    const match = pem.match(
      /-----BEGIN CERTIFICATE-----([A-Za-z0-9+/=\s]+)-----END CERTIFICATE-----/,
    );
    if (!match) return { ok: false, message: "No PEM certificate block found" };
    const b64 = match[1].replace(/\s+/g, "");
    return {
      ok: true,
      message: "PEM block detected",
      bytes: Math.floor((b64.length * 3) / 4),
      preview: b64.slice(0, 64) + "…",
    };
  }, [pem]);
  return (
    <div className="stack">
      <Field label="PEM">
        <textarea className="textarea" value={pem} onChange={(e) => setPem(e.target.value)} />
      </Field>
      <Panel title="Parse">
        <pre className="mono-block">{JSON.stringify(info, null, 2)}</pre>
      </Panel>
    </div>
  );
}

export function CorsBuilderTool() {
  const [origin, setOrigin] = useState("https://app.example.com");
  const [methods, setMethods] = useState("GET,POST,OPTIONS");
  const [headers, setHeaders] = useState("Content-Type, Authorization");
  const out = `Access-Control-Allow-Origin: ${origin}
Access-Control-Allow-Methods: ${methods}
Access-Control-Allow-Headers: ${headers}
Access-Control-Allow-Credentials: true
Vary: Origin`;
  return (
    <div className="stack">
      <Field label="Allow Origin">
        <input className="input" value={origin} onChange={(e) => setOrigin(e.target.value)} />
      </Field>
      <Field label="Methods">
        <input className="input" value={methods} onChange={(e) => setMethods(e.target.value)} />
      </Field>
      <Field label="Headers">
        <input className="input" value={headers} onChange={(e) => setHeaders(e.target.value)} />
      </Field>
      <Panel title="Headers" actions={<CopyButton getText={() => out} />}>
        <pre className="mono-block">{out}</pre>
      </Panel>
    </div>
  );
}

export function UrlParserTool() {
  const [url, setUrl] = useState(
    "https://user:pass@example.com:8443/path/x?x=1&y=2#hash",
  );
  const parsed = useMemo(() => {
    try {
      const u = new URL(url);
      return {
        href: u.href,
        protocol: u.protocol,
        username: u.username,
        password: u.password ? "•••" : "",
        host: u.host,
        hostname: u.hostname,
        port: u.port,
        pathname: u.pathname,
        search: u.search,
        hash: u.hash,
        params: Object.fromEntries(u.searchParams.entries()),
      };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Invalid URL" };
    }
  }, [url]);
  return (
    <div className="stack">
      <Field label="URL">
        <input className="input mono" value={url} onChange={(e) => setUrl(e.target.value)} />
      </Field>
      <Panel title="Parts">
        <pre className="mono-block">{JSON.stringify(parsed, null, 2)}</pre>
      </Panel>
    </div>
  );
}

export function QueryJsonTool() {
  const [mode, setMode] = useState<"q2j" | "j2q">("q2j");
  const [input, setInput] = useState("foo=1&bar=hello%20world");
  const output = useMemo(() => {
    try {
      if (mode === "q2j") {
        const q = input.startsWith("?") ? input.slice(1) : input;
        return JSON.stringify(
          Object.fromEntries(new URLSearchParams(q).entries()),
          null,
          2,
        );
      }
      const obj = JSON.parse(input);
      return new URLSearchParams(obj).toString();
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [input, mode]);
  return (
    <div className="stack">
      <div className="seg">
        <button type="button" className={mode === "q2j" ? "on" : ""} onClick={() => setMode("q2j")}>
          Query → JSON
        </button>
        <button type="button" className={mode === "j2q" ? "on" : ""} onClick={() => setMode("j2q")}>
          JSON → Query
        </button>
      </div>
      <div className="grid-2">
        <Field label="Input">
          <textarea className="textarea" value={input} onChange={(e) => setInput(e.target.value)} />
        </Field>
        <Field label="Output">
          <textarea className="textarea" value={output} readOnly />
        </Field>
      </div>
    </div>
  );
}

export function CidrCalcTool() {
  const [cidr, setCidr] = useState("192.168.1.0/24");
  const result = useMemo(() => calcCidr(cidr), [cidr]);
  return (
    <div className="stack">
      <Field label="CIDR">
        <input className="input mono" value={cidr} onChange={(e) => setCidr(e.target.value)} />
      </Field>
      <Panel title="Network">
        <pre className="mono-block">{JSON.stringify(result, null, 2)}</pre>
      </Panel>
    </div>
  );
}

function ipToInt(ip: string) {
  return ip.split(".").reduce((a, o) => (a << 8) + Number(o), 0) >>> 0;
}
function intToIp(n: number) {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
}
function calcCidr(input: string) {
  const m = input.trim().match(/^(\d+\.\d+\.\d+\.\d+)\/(\d+)$/);
  if (!m) return { error: "Expected a.b.c.d/nn" };
  const prefix = Number(m[2]);
  if (prefix < 0 || prefix > 32) return { error: "Prefix must be 0-32" };
  const ip = ipToInt(m[1]);
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const size = 2 ** (32 - prefix);
  return {
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    netmask: intToIp(mask),
    hosts: Math.max(size - 2, 0),
    size,
    firstHost: size > 2 ? intToIp(network + 1) : intToIp(network),
    lastHost: size > 2 ? intToIp(broadcast - 1) : intToIp(broadcast),
  };
}

const PORTS: Record<string, string> = {
  "20": "FTP data",
  "21": "FTP control",
  "22": "SSH",
  "25": "SMTP",
  "53": "DNS",
  "80": "HTTP",
  "110": "POP3",
  "143": "IMAP",
  "443": "HTTPS",
  "465": "SMTPS",
  "587": "SMTP submission",
  "993": "IMAPS",
  "995": "POP3S",
  "3306": "MySQL",
  "5432": "PostgreSQL",
  "6379": "Redis",
  "8080": "HTTP alt",
  "27017": "MongoDB",
};

export function PortLookupTool() {
  const [q, setQ] = useState("443");
  const hits = useMemo(() => {
    const query = q.trim().toLowerCase();
    return Object.entries(PORTS).filter(
      ([port, name]) => port.includes(query) || name.toLowerCase().includes(query),
    );
  }, [q]);
  return (
    <div className="stack">
      <Field label="Search port or service">
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} />
      </Field>
      <Panel title="Matches">
        <pre className="mono-block">
          {hits.map(([p, n]) => `${p.padEnd(6)} ${n}`).join("\n") || "No matches"}
        </pre>
      </Panel>
    </div>
  );
}
