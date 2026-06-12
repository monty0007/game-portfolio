import { useEffect, useState } from "react";
import { input } from "../store";

function useIsTouch() {
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);
  return touch;
}

function HoldButton({
  k,
  label,
  className,
}: {
  k: keyof typeof input;
  label: string;
  className?: string;
}) {
  return (
    <button
      className={`touch-btn ${className ?? ""}`}
      onPointerDown={(e) => {
        e.preventDefault();
        input[k] = true;
      }}
      onPointerUp={() => (input[k] = false)}
      onPointerLeave={() => (input[k] = false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {label}
    </button>
  );
}

export function TouchControls() {
  const isTouch = useIsTouch();
  if (!isTouch) return null;
  return (
    <div className="touch-controls">
      <div className="touch-group">
        <HoldButton k="left" label="◀" />
        <HoldButton k="right" label="▶" />
      </div>
      <div className="touch-group">
        <HoldButton k="back" label="▼" />
        <HoldButton k="forward" label="▲" className="accel" />
      </div>
    </div>
  );
}
