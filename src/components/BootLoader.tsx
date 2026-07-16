import { useEffect, useState, type ReactNode } from "react";

const HOLD_MS = 2400;
const FADE_MS = 280;

export function BootLoader({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    if (ready) {
      document.documentElement.classList.remove("boot-lock");
      return;
    }
    document.documentElement.classList.add("boot-lock");
    return () => document.documentElement.classList.remove("boot-lock");
  }, [ready]);

  useEffect(() => {
    const min = window.setTimeout(() => setFade(true), HOLD_MS);
    return () => window.clearTimeout(min);
  }, []);

  useEffect(() => {
    if (!fade) return;
    const done = window.setTimeout(() => setReady(true), FADE_MS);
    return () => window.clearTimeout(done);
  }, [fade]);

  return (
    <>
      {children}
      {!ready && (
        <div className={`boot-loader${fade ? " boot-loader--out" : ""}`}>
          <div className="boot-loader__ring" aria-hidden />
        </div>
      )}
    </>
  );
}
