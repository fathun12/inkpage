import type { CSSProperties } from "react";
import "@/styles/admin-upload.css";

// prep = getting the file ready (spinner). up = sending it (bar, with a percent when the browser can tell).
// ok = done (green check). error = failed (red cross).
export type UploadState = { phase: "prep" | "up" | "ok" | "error"; pct: number | null; label: string };

export function UploadBar({ state }: { state: UploadState }) {
  const { phase, pct, label } = state;
  const spinning = phase === "prep" || (phase === "up" && pct === null);
  const unknown = phase === "up" && pct === null;
  const style = pct === null ? undefined : ({ "--ub-p": `${pct}%` } as CSSProperties);

  return (
    <div className="ub" data-phase={phase} role="status">
      <div className="ub-row">
        <span className="ub-ic" data-spin={spinning ? "" : undefined} aria-hidden="true">
          {phase === "ok" && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12 5 5 9-10" />
            </svg>
          )}
          {phase === "error" && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          )}
        </span>
        <span className="ub-label">{label}</span>
        {phase === "up" && pct !== null && <span className="ub-pct">{pct}%</span>}
      </div>
      {phase !== "prep" && (
        <div className="ub-track">
          <span className="ub-fill" data-indeterminate={unknown ? "" : undefined} style={style} />
        </div>
      )}
    </div>
  );
}