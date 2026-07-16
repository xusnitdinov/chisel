import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { IconCheck, IconCopy, IconSave } from "./icons";

export function Button({
  variant = "default",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary" | "ghost" | "danger";
}) {
  const cls =
    variant === "primary"
      ? "btn btn-primary"
      : variant === "ghost"
        ? "btn btn-ghost"
        : variant === "danger"
          ? "btn btn-danger"
          : "btn";
  return <button className={[cls, className].filter(Boolean).join(" ")} {...props} />;
}

export function CopyButton({ getText }: { getText: () => string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      type="button"
      className="icon-btn"
      title={done ? "Copied" : "Copy"}
      aria-label={done ? "Copied" : "Copy"}
      onClick={async () => {
        await navigator.clipboard.writeText(getText());
        setDone(true);
        window.setTimeout(() => setDone(false), 1200);
      }}
    >
      {done ? <IconCheck size={16} /> : <IconCopy size={16} />}
    </Button>
  );
}

export function Panel({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="panel">
      <div className="panel-head">
        <div className="panel-title">{title}</div>
        {actions}
      </div>
      <div className="panel-body">{children}</div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  );
}

export function SaveBar({
  onSave,
  onLoad,
  hasSaved,
}: {
  onSave: () => void;
  onLoad?: () => void;
  hasSaved?: boolean;
}) {
  return (
    <div className="row" style={{ justifyContent: "flex-end" }}>
      {onLoad && hasSaved ? (
        <Button type="button" variant="ghost" onClick={onLoad}>
          Load saved
        </Button>
      ) : null}
      <Button type="button" onClick={onSave}>
        <IconSave size={15} />
        Save
      </Button>
    </div>
  );
}
