import { Field, Input, Textarea } from "@/components/ui/Field";
import { shopConfig } from "@/config/shop";
import { legalDraft } from "@/config/shop-legal";
import type { ResultAction } from "@/types/form";
import type { ShopSettings } from "@/types/shop";
import { CheckField } from "./panel/CheckField";
import { fingerprint } from "./panel/fingerprint";
import { PanelBlock } from "./panel/PanelBlock";
import { PanelForm } from "./panel/PanelForm";

const L = shopConfig.limits;

export function ShopSettingsForm({ action, settings }: { action: ResultAction; settings: ShopSettings }) {
  return (
    <PanelForm resultAction={action} resetKey={fingerprint(settings)} title="Shop settings" saveLabel="Save settings">
      <PanelBlock kind="options" hint="The master switch.">
        <CheckField
          name="is_open"
          label="Shop is open"
          hint="Closed: every product shows Out of stock and nobody can buy. The shop starts closed."
          checked={settings.is_open}
        />
      </PanelBlock>

      <PanelBlock kind="text" hint="Label and contact.">
        <Field label="Label on Home" htmlFor="home_title" hint="Optional. Default: Shop.">
          <Input id="home_title" name="home_title" maxLength={L.homeTitle} defaultValue={settings.home_title ?? ""} />
        </Field>
        <Field label="Contact email" htmlFor="contact_email" hint="Shown to buyers for questions and refunds.">
          <Input id="contact_email" name="contact_email" type="email" maxLength={L.email} defaultValue={settings.contact_email ?? ""} />
        </Field>
      </PanelBlock>

      <PanelBlock kind="text" hint="Terms, Privacy and Refund. Drafts: have them reviewed before you open the shop.">
        <p className="text-xs text-ink-soft">
          A first draft is filled in for you. It is NOT reviewed by a lawyer. Edit it, fill the words in [brackets], then save.
        </p>
        <Field label="Terms of Sale" htmlFor="terms">
          <Textarea id="terms" name="terms" rows={12} maxLength={L.legal} defaultValue={settings.terms ?? legalDraft.terms} />
        </Field>
        <Field label="Privacy Policy" htmlFor="privacy">
          <Textarea id="privacy" name="privacy" rows={10} maxLength={L.legal} defaultValue={settings.privacy ?? legalDraft.privacy} />
        </Field>
        <Field label="Refund Policy" htmlFor="refund">
          <Textarea id="refund" name="refund" rows={8} maxLength={L.legal} defaultValue={settings.refund ?? legalDraft.refund} />
        </Field>
      </PanelBlock>
    </PanelForm>
  );
}