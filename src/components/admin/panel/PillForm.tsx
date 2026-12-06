"use client";

import { useFormStatus } from "react-dom";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import type { AdminIconName } from "@/config/admin-menu";
import type { FormAction } from "@/types/form";

type Props = {
  action: FormAction;
  id: string;
  fields: Record<string, string>;
  icon: AdminIconName;
  label: string;
  on?: boolean;
};

function IconSubmit({ icon, label, on }: Pick<Props, "icon" | "label" | "on">) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="pl-btn" disabled={pending} aria-label={label} title={label} aria-pressed={on}>
      <AdminIcon name={icon} />
    </button>
  );
}

// A small icon button that sends one quick action (hide, pin) for one item.
export function PillForm({ action, id, fields, icon, label, on }: Props) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <IconSubmit icon={icon} label={label} on={on} />
    </form>
  );
}