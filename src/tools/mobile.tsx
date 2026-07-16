import { useEffect, useRef, useState } from "react";
import { Button, Field, Panel } from "../components/ui";

export function TapCounterTool() {
  const [count, setCount] = useState(0);
  const [cps, setCps] = useState(0);
  const startRef = useRef(0);
  const reset = () => {
    setCount(0);
    setCps(0);
    startRef.current = 0;
  };
  const tap = () => {
    const now = performance.now();
    if (!startRef.current) startRef.current = now;
    const next = count + 1;
    setCount(next);
    setCps(+((next / ((now - startRef.current) / 1000)) || 0).toFixed(1));
  };
  return (
    <div className="stack">
      <button type="button" className="mobile-big-btn" onPointerDown={(e) => { e.preventDefault(); tap(); }}>
        TAP
        <span>{count}</span>
      </button>
      <p className="faint" style={{ textAlign: "center" }}>{cps} taps / sec</p>
      <Button type="button" onClick={reset}>Reset</Button>
    </div>
  );
}

export function ShakeMeterTool() {
  const [shakes, setShakes] = useState(0);
  const [supported, setSupported] = useState(true);
  const lastRef = useRef(0);
  useEffect(() => {
    if (!window.DeviceMotionEvent) {
      setSupported(false);
      return;
    }
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const mag = Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0);
      const now = Date.now();
      if (mag > 18 && now - lastRef.current > 450) {
        lastRef.current = now;
        setShakes((s) => s + 1);
      }
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, []);
  return (
    <div className="stack">
      <Panel title="Shake meter">
        {!supported ? (
          <p>No motion sensors on this device.</p>
        ) : (
          <>
            <p className="mobile-stat">{shakes}</p>
            <p className="faint">Shake your phone to count bursts.</p>
            <Button type="button" onClick={() => setShakes(0)}>Reset</Button>
          </>
        )}
      </Panel>
    </div>
  );
}

export function BubbleLevelTool() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    if (!window.DeviceOrientationEvent) {
      setSupported(false);
      return;
    }
    const onOrient = (e: DeviceOrientationEvent) => {
      setTilt({ x: e.gamma ?? 0, y: (e.beta ?? 0) - 90 });
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, []);
  const level = Math.abs(tilt.x) < 4 && Math.abs(tilt.y) < 4;
  return (
    <div className="stack">
      <div className="level-board">
        <div
          className={`level-dot${level ? " level-dot--ok" : ""}`}
          style={{ transform: `translate(calc(-50% + ${tilt.x * 2}px), calc(-50% + ${tilt.y * 2}px))` }}
        />
      </div>
      <p className="faint" style={{ textAlign: "center" }}>
        {supported ? (level ? "Level!" : `Tilt X ${tilt.x.toFixed(1)}° · Y ${tilt.y.toFixed(1)}°`) : "Orientation not available"}
      </p>
    </div>
  );
}

export function TouchPaintTool() {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const resize = () => {
      const rect = c.getBoundingClientRect();
      c.width = rect.width * devicePixelRatio;
      c.height = rect.height * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "var(--accent)";
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const pos = (e: React.PointerEvent) => {
    const c = ref.current!;
    const r = c.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const draw = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const ctx = ref.current!.getContext("2d")!;
    const p = pos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };
  return (
    <div className="stack">
      <canvas
        ref={ref}
        className="touch-canvas"
        onPointerDown={(e) => {
          drawing.current = true;
          const ctx = ref.current!.getContext("2d")!;
          const p = pos(e);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={draw}
        onPointerUp={() => { drawing.current = false; }}
        onPointerLeave={() => { drawing.current = false; }}
      />
      <Button type="button" onClick={() => {
        const c = ref.current!;
        c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
      }}>Clear</Button>
    </div>
  );
}

export function PocketLightTool() {
  const [mode, setMode] = useState<"white" | "red" | "black">("white");
  const bg = mode === "white" ? "#fff" : mode === "red" ? "#ff2a2a" : "#000";
  const fg = mode === "white" ? "#111" : "#fff";
  return (
    <div className="stack">
      <div className="seg">
        {(["white", "red", "black"] as const).map((m) => (
          <button key={m} type="button" className={mode === m ? "on" : ""} onClick={() => setMode(m)}>{m}</button>
        ))}
      </div>
      <div className="pocket-light" style={{ background: bg, color: fg }}>
        {mode === "white" ? "Flashlight white" : mode === "red" ? "Night-safe red" : "Screen off black"}
      </div>
    </div>
  );
}

export function QuickShareTool() {
  const [text, setText] = useState("Check out Chisel - 120 browser tools!");
  const [msg, setMsg] = useState("");
  const canShare = typeof navigator.share === "function";
  return (
    <div className="stack">
      <Field label="Text to share">
        <textarea className="input mobile-input" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
      </Field>
      <Button
        type="button"
        variant="primary"
        disabled={!canShare}
        onClick={async () => {
          try {
            await navigator.share({ text });
            setMsg("Shared!");
          } catch {
            setMsg("Share cancelled or blocked.");
          }
        }}
      >
        Share
      </Button>
      {!canShare ? <p className="faint">Web Share API needs a phone browser.</p> : null}
      {msg ? <p className="faint">{msg}</p> : null}
    </div>
  );
}

export function ScrollRaceTool() {
  const [fps, setFps] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    let frames = 0;
    let last = performance.now();
    const tick = (now: number) => {
      frames += 1;
      if (now - last >= 1000) {
        setFps(frames);
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="stack">
      <p className="mobile-stat">{fps} FPS</p>
      <p className="faint" style={{ textAlign: "center" }}>Scroll the box below and watch repaint rate.</p>
      <div ref={boxRef} className="scroll-race">
        {Array.from({ length: 40 }, (_, i) => (
          <div key={i} className="scroll-race-row">Row {i + 1} — fling scroll test</div>
        ))}
      </div>
    </div>
  );
}

export function PinchTestTool() {
  const [scale, setScale] = useState(1);
  const startDist = useRef(0);
  const startScale = useRef(1);
  const dist = (t0: React.Touch, t1: React.Touch) =>
    Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
  return (
    <div className="stack">
      <div
        className="pinch-stage"
        onTouchStart={(e) => {
          if (e.touches.length === 2) {
            startDist.current = dist(e.touches[0], e.touches[1]);
            startScale.current = scale;
          }
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 2) {
            const next = startScale.current * (dist(e.touches[0], e.touches[1]) / startDist.current);
            setScale(Math.min(3, Math.max(0.4, next)));
          }
        }}
      >
        <div className="pinch-box" style={{ transform: `scale(${scale})` }}>
          Pinch me
          <span>{Math.round(scale * 100)}%</span>
        </div>
      </div>
      <Button type="button" onClick={() => setScale(1)}>Reset zoom</Button>
    </div>
  );
}

export function VibeTestTool() {
  const patterns: Record<string, number[]> = {
    Short: [80],
    SOS: [100, 50, 100, 50, 100, 150, 200, 50, 200, 50, 200, 150, 100, 50, 100, 50, 100],
    Pulse: [200, 100, 200, 100, 200],
  };
  const supported = typeof navigator.vibrate === "function";
  return (
    <div className="stack">
      {!supported ? <p className="faint">Vibration API not available here.</p> : null}
      <div className="seg mobile-seg">
        {Object.keys(patterns).map((k) => (
          <button key={k} type="button" disabled={!supported} onClick={() => navigator.vibrate(patterns[k])}>{k}</button>
        ))}
      </div>
    </div>
  );
}

export function DeviceCardTool() {
  const [battery, setBattery] = useState<string>("…");
  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean }> };
    nav.getBattery?.().then((b) => setBattery(`${Math.round(b.level * 100)}% ${b.charging ? "charging" : "on battery"}`)).catch(() => setBattery("n/a"));
  }, []);
  const lines = [
    `Screen: ${screen.width}×${screen.height} @${devicePixelRatio}x`,
    `Viewport: ${window.innerWidth}×${window.innerHeight}`,
    `Orientation: ${screen.orientation?.type ?? "unknown"}`,
    `Touch points: ${navigator.maxTouchPoints}`,
    `Platform: ${navigator.platform}`,
    `Battery: ${battery}`,
    `Safe area top: ${getComputedStyle(document.documentElement).getPropertyValue("env(safe-area-inset-top)") || "0"}`,
  ];
  return (
    <div className="stack">
      <Panel title="Device snapshot">
        <pre className="code-block">{lines.join("\n")}</pre>
      </Panel>
    </div>
  );
}
