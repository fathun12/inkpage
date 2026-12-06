type Props = { name: string; label: string; hint?: string; checked?: boolean; value?: string };

export function CheckField({ name, label, hint, checked, value }: Props) {
  return (
    <label className="flex flex-col gap-0.5 text-sm">
      <span className="flex items-center gap-2">
        <input type="checkbox" name={name} value={value} defaultChecked={checked} className="accent-accent" />
        {label}
      </span>
      {hint && <span className="pl-6 text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}