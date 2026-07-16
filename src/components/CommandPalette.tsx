import { useEffect, useMemo, useState } from "react";
import { TOOLS, type ToolMeta } from "../data/tools";

export function CommandPalette({
  open,
  onClose,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return TOOLS.slice(0, 12);
    return TOOLS.filter((t) => matches(t, query)).slice(0, 20);
  }, [q]);

  useEffect(() => {
    if (!open) {
      setQ("");
      setActive(0);
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [q]);

  if (!open) return null;

  return (
    <div
      className="palette-backdrop"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setActive((i) => Math.min(i + 1, results.length - 1));
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          setActive((i) => Math.max(i - 1, 0));
        }
        if (e.key === "Enter" && results[active]) {
          onPick(results[active].id);
          onClose();
        }
      }}
    >
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <input
          autoFocus
          placeholder="Jump to a tool… (Ctrl+Q)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="palette-list">
          {results.length === 0 ? (
            <div className="empty">No tools match</div>
          ) : (
            results.map((t, i) => (
              <button
                key={t.id}
                type="button"
                className={`palette-item${i === active ? " active" : ""}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => {
                  onPick(t.id);
                  onClose();
                }}
              >
                <span>{t.name}</span>
                <small>{t.category}</small>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function matches(t: ToolMeta, q: string) {
  return (
    t.name.toLowerCase().includes(q) ||
    t.description.toLowerCase().includes(q) ||
    t.category.toLowerCase().includes(q) ||
    t.keywords.some((k) => k.includes(q))
  );
}
