import { useMemo, useState } from "react";
import { marked } from "marked";
import mammoth from "mammoth";
import { jsPDF } from "jspdf";
import { Button, CopyButton, Field, Panel } from "../components/ui";
import { downloadBlob, downloadText } from "./shared";

function rowsToCsv(rows: Record<string, unknown>[]) {
  if (!rows.length) return "";
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return s.includes(",") || s.includes('"') || s.includes("\n")
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  return [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
}

export function ImageConvertTool() {
  const [format, setFormat] = useState<"image/png" | "image/jpeg" | "image/webp">("image/png");
  const [preview, setPreview] = useState("");
  const [name, setName] = useState("converted");
  const onFile = (f: File) => {
    const img = new Image();
    const url = URL.createObjectURL(f);
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      c.getContext("2d")!.drawImage(img, 0, 0);
      setPreview(c.toDataURL(format, 0.92));
      setName(f.name.replace(/\.[^.]+$/, ""));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };
  const ext = format === "image/png" ? "png" : format === "image/jpeg" ? "jpg" : "webp";
  return (
    <div className="stack">
      <div className="seg">
        {(["image/png", "image/jpeg", "image/webp"] as const).map((f) => (
          <button key={f} type="button" className={format === f ? "on" : ""} onClick={() => setFormat(f)}>{ext}</button>
        ))}
      </div>
      <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      {preview ? (
        <>
          <img src={preview} alt="" style={{ maxWidth: "100%", borderRadius: 8 }} />
          <Button type="button" variant="primary" onClick={() => {
            fetch(preview).then((r) => r.blob()).then((b) => downloadBlob(`${name}.${ext}`, b));
          }}>Download {ext.toUpperCase()}</Button>
        </>
      ) : null}
    </div>
  );
}

export function MdExportTool() {
  const [md, setMd] = useState("# Hello\n\nExport **markdown** as HTML.");
  const html = useMemo(() => marked.parse(md) as string, [md]);
  return (
    <div className="stack">
      <Field label="Markdown"><textarea className="textarea" value={md} onChange={(e) => setMd(e.target.value)} /></Field>
      <Panel title="Preview"><div className="md-preview" dangerouslySetInnerHTML={{ __html: html }} /></Panel>
      <Button type="button" variant="primary" onClick={() => downloadText("export.html", `<!DOCTYPE html><html><head><meta charset=utf-8><title>Export</title></head><body>${html}</body></html>`)}>Download HTML</Button>
    </div>
  );
}

export function JsonCsvFileTool() {
  const [json, setJson] = useState('[{"name":"Ada","role":"dev"},{"name":"Lin","role":"design"}]');
  const csv = useMemo(() => {
    try {
      const data = JSON.parse(json);
      const rows = Array.isArray(data) ? data : [data];
      return rowsToCsv(rows as Record<string, unknown>[]);
    } catch (e) { return e instanceof Error ? e.message : "Error"; }
  }, [json]);
  return (
    <div className="stack">
      <Field label="JSON array"><textarea className="textarea" value={json} onChange={(e) => setJson(e.target.value)} /></Field>
      <Panel title="CSV" actions={<CopyButton getText={() => csv} />}><pre className="code-block">{csv}</pre></Panel>
      <Button type="button" variant="primary" onClick={() => downloadText("export.csv", csv)}>Download CSV</Button>
    </div>
  );
}

export function CsvTsvTool() {
  const [input, setInput] = useState("name,role\nAda,dev\nLin,design");
  const [mode, setMode] = useState<"csv2tsv" | "tsv2csv">("csv2tsv");
  const out = useMemo(() => {
    if (mode === "csv2tsv") return input.replace(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/g, "\t").replace(/"/g, "");
    return input.split("\n").map((line) => line.split("\t").map((c) => (c.includes(",") ? `"${c}"` : c)).join(",")).join("\n");
  }, [input, mode]);
  return (
    <div className="stack">
      <div className="seg">
        <button type="button" className={mode === "csv2tsv" ? "on" : ""} onClick={() => setMode("csv2tsv")}>CSV → TSV</button>
        <button type="button" className={mode === "tsv2csv" ? "on" : ""} onClick={() => setMode("tsv2csv")}>TSV → CSV</button>
      </div>
      <Field label="Input"><textarea className="textarea" value={input} onChange={(e) => setInput(e.target.value)} /></Field>
      <Panel title="Output" actions={<CopyButton getText={() => out} />}><pre className="code-block">{out}</pre></Panel>
      <Button type="button" onClick={() => downloadText(mode === "csv2tsv" ? "export.tsv" : "export.csv", out)}>Download</Button>
    </div>
  );
}

export function TextPdfTool() {
  const [text, setText] = useState("Chisel file converter\n\nPlain text → PDF in your browser.");
  return (
    <div className="stack">
      <Field label="Text"><textarea className="textarea" rows={10} value={text} onChange={(e) => setText(e.target.value)} /></Field>
      <Button type="button" variant="primary" onClick={() => {
        const doc = new jsPDF();
        const lines = doc.splitTextToSize(text, 180);
        doc.text(lines, 14, 20);
        doc.save("export.pdf");
      }}>Download PDF</Button>
    </div>
  );
}

export function HtmlPdfTool() {
  const [html, setHtml] = useState("<h1>Invoice</h1><p>Client: Acme Corp</p><p>Total: $120</p>");
  const print = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><title>Print</title><style>body{font-family:system-ui;padding:2rem}</style></head><body>${html}</body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };
  return (
    <div className="stack">
      <Field label="HTML"><textarea className="textarea" value={html} onChange={(e) => setHtml(e.target.value)} /></Field>
      <Panel title="Preview"><div dangerouslySetInnerHTML={{ __html: html }} /></Panel>
      <Button type="button" variant="primary" onClick={print}>Print / Save as PDF</Button>
    </div>
  );
}

export function DocxHtmlTool() {
  const [html, setHtml] = useState("");
  const [msg, setMsg] = useState("");
  const onFile = async (f: File) => {
    setMsg("Converting…");
    try {
      const buf = await f.arrayBuffer();
      const res = await mammoth.convertToHtml({ arrayBuffer: buf });
      setHtml(res.value);
      setMsg(res.messages.length ? res.messages.map((m) => m.message).join("\n") : "Done");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  };
  const printPdf = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><meta charset=utf-8><title>Document</title><style>body{font-family:Georgia,serif;max-width:720px;margin:2rem auto;line-height:1.6}</style></head><body>${html}</body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };
  return (
    <div className="stack">
      <input type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      {msg ? <p className="faint">{msg}</p> : null}
      {html ? (
        <>
          <Panel title="HTML preview"><div className="md-preview" dangerouslySetInnerHTML={{ __html: html }} /></Panel>
          <div className="row">
            <Button type="button" variant="primary" onClick={printPdf}>Word → PDF (Print)</Button>
            <Button type="button" onClick={() => downloadText("document.html", html)}>Download HTML</Button>
          </div>
        </>
      ) : null}
    </div>
  );
}

export function DocxTextTool() {
  const [text, setText] = useState("");
  const onFile = async (f: File) => {
    const buf = await f.arrayBuffer();
    const res = await mammoth.extractRawText({ arrayBuffer: buf });
    setText(res.value);
  };
  return (
    <div className="stack">
      <input type="file" accept=".docx" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      <Panel title="Plain text" actions={<CopyButton getText={() => text} />}><textarea className="textarea" value={text} readOnly /></Panel>
      <Button type="button" onClick={() => downloadText("document.txt", text)} disabled={!text}>Download TXT</Button>
    </div>
  );
}

export function FileBase64Tool() {
  const [out, setOut] = useState("");
  const [name, setName] = useState("");
  const onFile = (f: File) => {
    setName(f.name);
    const r = new FileReader();
    r.onload = () => setOut(String(r.result).split(",")[1] ?? String(r.result));
    r.readAsDataURL(f);
  };
  return (
    <div className="stack">
      <input type="file" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      {name ? <p className="faint">{name}</p> : null}
      <Panel title="Base64" actions={<CopyButton getText={() => out} />}><textarea className="textarea" value={out} readOnly /></Panel>
    </div>
  );
}

export function Base64FileTool() {
  const [b64, setB64] = useState("");
  const [filename, setFilename] = useState("download.bin");
  const [mime, setMime] = useState("application/octet-stream");
  const save = () => {
    const bin = atob(b64.replace(/\s/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    downloadBlob(filename, new Blob([bytes], { type: mime }));
  };
  return (
    <div className="stack">
      <Field label="Filename"><input className="input" value={filename} onChange={(e) => setFilename(e.target.value)} /></Field>
      <Field label="MIME"><input className="input" value={mime} onChange={(e) => setMime(e.target.value)} /></Field>
      <Field label="Base64"><textarea className="textarea" value={b64} onChange={(e) => setB64(e.target.value)} /></Field>
      <Button type="button" variant="primary" onClick={save} disabled={!b64.trim()}>Download file</Button>
    </div>
  );
}
