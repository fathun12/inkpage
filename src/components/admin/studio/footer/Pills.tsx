const pill =
  "ink-border cursor-pointer rounded-full px-3 py-1.5 text-sm has-checked:bg-ink has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink";

// A row of radio pills. The inputs have no form name: the studio sends the whole draft.
export function Pills<T extends string>({
  name,
  items,
  labels,
  value,
  onPick,
}: {
  name: string;
  items: readonly T[];
  labels: Record<T, string>;
  value: T;
  onPick: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((a) => (
        <label key={a} className={pill}>
          <input
            type="radio"
            name={`ui_${name}`}
            value={a}
            checked={value === a}
            onChange={() => onPick(a)}
            className="sr-only"
          />
          {labels[a]}
        </label>
      ))}
    </div>
  );
}