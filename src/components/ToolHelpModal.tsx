import { useEffect } from "react";
import { getToolHelp } from "../data/tool-help";
import { Button } from "./ui";
import { categoryIcon, IconClear } from "./icons";
import type { ToolMeta } from "../data/tools";

export function ToolHelpModal({
  tool,
  onClose,
  firstVisit = false,
}: {
  tool: ToolMeta;
  onClose: () => void;
  firstVisit?: boolean;
}) {
  const help = getToolHelp(tool.id, tool.description);
  const examples = help.examples ?? [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal tool-help-modal" onClick={(e) => e.stopPropagation()}>
        <div className="help-modal-top">
          <div className="help-modal-head">
            <span className="help-modal-ico" aria-hidden>
              {categoryIcon(tool.category, 18)}
            </span>
            <div>
              <p className="help-modal-cat">{tool.category}</p>
              <h2>{tool.name}</h2>
            </div>
          </div>
          <button
            type="button"
            className="help-modal-close"
            onClick={onClose}
            aria-label="Close help"
            title="Close"
          >
            <IconClear size={16} />
          </button>
        </div>

        {firstVisit ? (
          <p className="help-first-visit">First time here? Here is how this tool works.</p>
        ) : null}

        <div className="help-blocks">
          <div className="help-block">
            <h3>What it does</h3>
            <p>{help.what}</p>
          </div>
          <div className="help-block">
            <h3>How to use it</h3>
            <p>{help.how}</p>
          </div>
          {examples.length > 0 ? (
            <div className="help-block">
              <h3>Examples</h3>
              <ul className="help-examples">
                {examples.map((example) => (
                  <li key={example}>
                    <code>{example}</code>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {help.tip ? (
            <div className="help-block help-tip">
              <h3>Tip</h3>
              <p>{help.tip}</p>
            </div>
          ) : null}
        </div>

        <div className="help-modal-foot">
          <Button type="button" variant="primary" onClick={onClose}>
            {firstVisit ? "Got it" : "Close"}
          </Button>
        </div>
      </div>
    </div>
  );
}
