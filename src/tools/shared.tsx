import { useMemo, useState, type ReactNode } from "react";
import { useApp } from "../lib/app-context";
import { Button, CopyButton, Panel, SaveBar } from "../components/ui";

export function useSavedDraft(toolId: string, initial = "") {
  const { readTool, persistTool } = useApp();
  const [value, setValue] = useState(() => readTool(toolId) || initial);
  return {
    value,
    setValue,
    save: () => persistTool(toolId, value),
    load: () => setValue(readTool(toolId) || initial),
    hasSaved: Boolean(readTool(toolId)),
  };
}

export function DualIO({
  input,
  setInput,
  output,
  inputLabel = "Input",
  outputLabel = "Output",
  rows,
  actions,
}: {
  input: string;
  setInput: (v: string) => void;
  output: string;
  inputLabel?: string;
  outputLabel?: string;
  rows?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="stack">
      {rows}
      <div className="grid-2">
        <Panel
          title={inputLabel}
          actions={
            <Button type="button" variant="ghost" onClick={() => setInput("")}>
              Clear
            </Button>
          }
        >
          <textarea
            className="textarea"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </Panel>
        <Panel
          title={outputLabel}
          actions={
            <>
              {actions}
              <CopyButton getText={() => output} />
            </>
          }
        >
          <textarea className="textarea" value={output} readOnly spellCheck={false} />
        </Panel>
      </div>
    </div>
  );
}

export function TransformTool({
  toolId,
  transform,
  placeholder,
}: {
  toolId: string;
  transform: (input: string, mode: string) => string;
  placeholder?: string;
  modes?: { id: string; label: string }[];
}) {
  const draft = useSavedDraft(toolId, placeholder ?? "");
  const [mode, setMode] = useState("run");
  const output = useMemo(() => {
    try {
      return transform(draft.value, mode);
    } catch (e) {
      return e instanceof Error ? e.message : "Error";
    }
  }, [draft.value, mode, transform]);

  return (
    <div className="stack">
      <SaveBar onSave={draft.save} onLoad={draft.load} hasSaved={draft.hasSaved} />
      <DualIO
        input={draft.value}
        setInput={draft.setValue}
        output={output}
        rows={
          <div className="seg">
            <button
              type="button"
              className={mode === "run" ? "on" : ""}
              onClick={() => setMode("run")}
            >
              Transform
            </button>
          </div>
        }
      />
    </div>
  );
}

export function bytesToHex(bytes: Uint8Array) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha(algo: string, text: string) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest(algo, data);
  return bytesToHex(new Uint8Array(digest));
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain" });
  downloadBlob(filename, blob);
}

export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(2)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}
