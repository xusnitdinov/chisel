import { useMemo, useState } from "react";
import { Button, CopyButton, Field, Panel } from "../components/ui";
import { downloadText } from "./shared";

export function RobotsTxtTool() {
  const [allow, setAllow] = useState("/");
  const [disallow, setDisallow] = useState("/admin\n/api/private");
  const [sitemap, setSitemap] = useState("https://example.com/sitemap.xml");
  const out = useMemo(() => {
    const lines = ["User-agent: *", `Allow: ${allow}`, ...disallow.split("\n").filter(Boolean).map((d) => `Disallow: ${d}`), sitemap ? `Sitemap: ${sitemap}` : ""].filter(Boolean);
    return lines.join("\n");
  }, [allow, disallow, sitemap]);
  return (
    <div className="stack">
      <Field label="Allow"><input className="input" value={allow} onChange={(e) => setAllow(e.target.value)} /></Field>
      <Field label="Disallow paths (one per line)"><textarea className="textarea" rows={3} value={disallow} onChange={(e) => setDisallow(e.target.value)} /></Field>
      <Field label="Sitemap URL"><input className="input" value={sitemap} onChange={(e) => setSitemap(e.target.value)} /></Field>
      <Panel title="robots.txt" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
    </div>
  );
}

export function SitemapXmlTool() {
  const [urls, setUrls] = useState("https://example.com/\nhttps://example.com/about");
  const xml = useMemo(() => {
    const items = urls.split("\n").map((u) => u.trim()).filter(Boolean);
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>`;
  }, [urls]);
  return (
    <div className="stack">
      <Field label="URLs (one per line)"><textarea className="textarea" value={urls} onChange={(e) => setUrls(e.target.value)} /></Field>
      <Panel title="sitemap.xml" actions={<CopyButton getText={() => xml} />}><pre className="code-block">{xml}</pre></Panel>
      <Button type="button" onClick={() => downloadText("sitemap.xml", xml)}>Download</Button>
    </div>
  );
}

export function MetaSeoTool() {
  const [title, setTitle] = useState("Chisel — 150 dev tools");
  const [desc, setDesc] = useState("Browser utilities for developers.");
  const [url, setUrl] = useState("https://chisel-app.pages.dev");
  const tags = useMemo(() => `<title>${title}</title>
<meta name="description" content="${desc}" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${desc}" />
<meta property="og:url" content="${url}" />
<meta property="og:type" content="website" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${desc}" />`, [title, desc, url]);
  return (
    <div className="stack">
      <Field label="Title"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field label="Description"><input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
      <Field label="URL"><input className="input" value={url} onChange={(e) => setUrl(e.target.value)} /></Field>
      <Panel title="Meta tags" actions={<CopyButton getText={() => tags} />}><pre className="code-block">{tags}</pre></Panel>
    </div>
  );
}

export function HtaccessTool() {
  const [type, setType] = useState("https");
  const snippet = useMemo(() => {
    if (type === "https") return `RewriteEngine On\nRewriteCond %{HTTPS} off\nRewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]`;
    if (type === "spa") return `RewriteEngine On\nRewriteBase /\nRewriteRule ^index\\.html$ - [L]\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteCond %{REQUEST_FILENAME} !-d\nRewriteRule . /index.html [L]`;
    return `# Cache static assets\n<FilesMatch "\\.(css|js|png|jpg|webp|svg|woff2)$">\n  Header set Cache-Control "public, max-age=31536000, immutable"\n</FilesMatch>`;
  }, [type]);
  return (
    <div className="stack">
      <div className="seg">
        <button type="button" className={type === "https" ? "on" : ""} onClick={() => setType("https")}>HTTPS redirect</button>
        <button type="button" className={type === "spa" ? "on" : ""} onClick={() => setType("spa")}>SPA fallback</button>
        <button type="button" className={type === "cache" ? "on" : ""} onClick={() => setType("cache")}>Cache headers</button>
      </div>
      <Panel title=".htaccess" actions={<CopyButton getText={() => snippet} />}><pre className="code-block">{snippet}</pre></Panel>
    </div>
  );
}

export function BytesUnitTool() {
  const [val, setVal] = useState("1048576");
  const [from, setFrom] = useState<"B" | "KB" | "MB" | "GB">("B");
  const units = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3 };
  const out = useMemo(() => {
    const n = +val;
    if (!Number.isFinite(n)) return "Invalid number";
    const bytes = n * units[from];
    return Object.entries(units).map(([u, m]) => `${u}: ${(bytes / m).toFixed(u === "B" ? 0 : 4)}`).join("\n");
  }, [val, from]);
  return (
    <div className="stack">
      <div className="row">
        <input className="input" value={val} onChange={(e) => setVal(e.target.value)} />
        <select className="select" value={from} onChange={(e) => setFrom(e.target.value as typeof from)}>
          {Object.keys(units).map((u) => <option key={u}>{u}</option>)}
        </select>
      </div>
      <pre className="code-block">{out}</pre>
    </div>
  );
}

export function MarkdownTocTool() {
  const [md, setMd] = useState("## Intro\n\n## Setup\n\n### Install\n\n## API");
  const toc = useMemo(() => {
    const lines = md.split("\n").filter((l) => /^#{1,6}\s/.test(l));
    return lines.map((l) => {
      const m = l.match(/^(#{1,6})\s+(.+)/);
      if (!m) return "";
      const depth = m[1].length;
      const slug = m[2].toLowerCase().replace(/[^\w]+/g, "-");
      return `${"  ".repeat(depth - 1)}- [${m[2]}](#${slug})`;
    }).join("\n");
  }, [md]);
  return (
    <div className="stack">
      <Field label="Markdown headings"><textarea className="textarea" value={md} onChange={(e) => setMd(e.target.value)} /></Field>
      <Panel title="Table of contents" actions={<CopyButton getText={() => toc} />}><pre className="code-block">{toc || "No headings found"}</pre></Panel>
    </div>
  );
}

export function JwtCountdownTool() {
  const [token, setToken] = useState("");
  const info = useMemo(() => {
    try {
      const p = token.replace(/^Bearer\s+/i, "").split(".")[1];
      if (!p) return "Paste a JWT";
      const payload = JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/")));
      if (!payload.exp) return "No exp claim";
      const exp = payload.exp * 1000;
      const diff = exp - Date.now();
      const abs = Math.abs(diff);
      const mins = Math.floor(abs / 60000);
      return diff > 0 ? `Expires in ${mins} min (${new Date(exp).toLocaleString()})` : `Expired ${mins} min ago (${new Date(exp).toLocaleString()})`;
    } catch { return "Invalid JWT payload"; }
  }, [token]);
  return (
    <div className="stack">
      <Field label="JWT"><textarea className="textarea" rows={4} value={token} onChange={(e) => setToken(e.target.value)} placeholder="eyJ..." /></Field>
      <p>{info}</p>
    </div>
  );
}

export function UuidBulkTool() {
  const [count, setCount] = useState(5);
  const [seed, setSeed] = useState(0);
  const ids = useMemo(
    () => Array.from({ length: Math.min(100, Math.max(1, count)) }, () => crypto.randomUUID()),
    [count, seed],
  );
  return (
    <div className="stack">
      <Field label="Count"><input className="input" type="number" min={1} max={100} value={count} onChange={(e) => setCount(+e.target.value)} /></Field>
      <Panel title="UUIDs" actions={<CopyButton getText={() => ids.join("\n")} />}><pre className="code-block">{ids.join("\n")}</pre></Panel>
      <Button type="button" variant="primary" onClick={() => setSeed((s) => s + 1)}>Regenerate</Button>
    </div>
  );
}
