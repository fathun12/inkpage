"use client";

import { useFormStatus } from "react-dom";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import { pushToast } from "@/components/ui/toast/toast-store";
import type { AdminIconName } from "@/config/admin-menu";
import type { FormAction, ResultAction } from "@/types/form";

type Shared = {
  id: string;
  fields: Record<string, string>;
  icon: AdminIconName;
  label: string;
  on?: boolean;
};

function IconSubmit({ icon, label, on }: Pick<Shared, "icon" | "label" | "on">) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="pl-btn" disabled={pending} aria-label={label} title={label} aria-pressed={on}>
      <AdminIcon name={icon} />
    </button>
  );
}

function Hidden({ id, fields }: Pick<Shared, "id" | "fields">) {
  return (
    <>
      <input type="hidden" name="id" value={id} />
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
    </>
  );
}

// A small icon button that sends one quick action (hide, pin) for one item. The action redirects.
export function PillForm({ action, id, fields, icon, label, on }: Shared & { action: FormAction }) {
  return (
    <form action={action}>
      <Hidden id={id} fields={fields} />
      <IconSubmit icon={icon} label={label} on={on} />
    </form>
  );
}

// The same button for the new way (phase B): the action returns the result, which shows as a toast.
export function ResultPillForm({ action, id, fields, icon, label, on }: Shared & { action: ResultAction }) {
  async function run(data: FormData) {
    try {
      const result = await action(data);
      pushToast(result.ok ? "ok" : "error", result.message);
    } catch {
      pushToast("error", "Could not reach the server. Check your connection and try again.");
    }
  }

  return (
    <form action={run}>
      <Hidden id={id} fields={fields} />
      <IconSubmit icon={icon} label={label} on={on} />
    </form>
  );
}