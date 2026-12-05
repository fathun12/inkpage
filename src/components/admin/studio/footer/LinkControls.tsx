import {
  footerLinkEffectHints,
  footerLinkEffectLabels,
  footerLinkEffects,
  type FooterLinks,
} from "@/config/footer-links";
import { Pills } from "./Pills";

type Props = { value: FooterLinks; onChange: (patch: Partial<FooterLinks>) => void };

// Hover effect of the links in Explore and Connect. The input has no form name: the studio sends the whole draft.
export function LinkControls({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Link hover</span>
      <div className="flex flex-col gap-2">
        <Pills
          name="footer_link_effect"
          items={footerLinkEffects}
          labels={footerLinkEffectLabels}
          value={value.effect}
          onPick={(e) => onChange({ effect: e })}
        />
        <p className="text-xs text-ink-soft">{footerLinkEffectHints[value.effect]}</p>
        <p className="text-xs text-ink-soft">For the links in Explore and Connect.</p>
      </div>
    </div>
  );
}