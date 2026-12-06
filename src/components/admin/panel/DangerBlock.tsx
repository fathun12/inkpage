import { SubmitButton } from "@/components/ui/SubmitButton";
import type { FormAction } from "@/types/form";
import { PanelBlock } from "./PanelBlock";

type Props = {
  action: FormAction;
  fields?: Record<string, string>;
  summary: string;
  button: string;
  // A checkbox that must be ticked before the button works.
  confirm?: string;
  note?: string;
};

// The red block at the bottom of a panel. Its own form, closed by default, so it is never sent by mistake.
export function DangerBlock({ action, fields = {}, summary, button, confirm, note }: Props) {
  return (
    <PanelBlock kind="danger">
      <details>
        <summary className="cursor-pointer list-none text-sm">{summary}</summary>
        <form action={action} className="mt-3 flex flex-col gap-3">
          {Object.entries(fields).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          {note && <p className="pb-hint">{note}</p>}
          {confirm && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="confirm" required className="accent-accent" />
              {confirm}
            </label>
          )}
          <div>
            <SubmitButton size="sm" variant="danger" pendingLabel="Working...">
              {button}
            </SubmitButton>
          </div>
        </form>
      </details>
    </PanelBlock>
  );
}