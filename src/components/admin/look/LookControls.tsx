"use client";

import { toneLabels, toneSources, type ToneSource } from "@/config/admin-look";
import type { Range } from "@/config/card";

type PillsProps<T extends string> = {
  label: string;
  value: string;
  options: readonly T[];
  labels: Record<T, string>;
  onChange: (value: T) => void;
};

// One choice out of a few, as pills.
export function Pills<T extends string>({ label, value, options, labels, onChange }: PillsProps<T>) {
  return (
    <div className="lk-pills" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          className="lk-pill"
          onClick={() => onChange(o)}
        >
          {labels[o]}
        </button>
      ))}
    </div>
  );
}

const swatch: Record<Exclude<ToneSource, "custom">, string> = {
  primary: "var(--c-bg)",
  secondary: "var(--c-band)",
  tertiary: "var(--c-tertiary)",
};

type ToneProps = {
  label: string;
  value: ToneSource;
  custom: string;
  onPick: (source: ToneSource) => void;
  onCustom: (hex: string) => void;
};

// Primary, Secondary, Tertiary (from the theme) or your own color.
export function ToneSwatches({ label, value, custom, onPick, onCustom }: ToneProps) {
  return (
    <div className="lk-pills" role="radiogroup" aria-label={label}>
      {toneSources.map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={value === s}
          className="lk-pill"
          onClick={() => onPick(s)}
        >
          <span className="lk-dot" style={{ background: s === "custom" ? custom : swatch[s] }} aria-hidden="true" />
          {toneLabels[s]}
        </button>
      ))}
      {value === "custom" && (
        <input
          type="color"
          className="lk-color"
          value={custom}
          aria-label={`${label}: custom color`}
          onChange={(e) => onCustom(e.target.value)}
        />
      )}
    </div>
  );
}

type SliderProps = { label: string; range: Range; value: number; unit?: string; onChange: (value: number) => void };

export function Slider({ label, range, value, unit = "", onChange }: SliderProps) {
  return (
    <label className="lk-slider">
      <span>{label}</span>
      <span className="lk-val">
        {value}
        {unit}
      </span>
      <input
        type="range"
        min={range.min}
        max={range.max}
        step={range.step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}