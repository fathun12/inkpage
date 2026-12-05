import {
  footerTextColorHints,
  footerTextColorLabels,
  footerTextColors,
  footerTextSizeHints,
  footerTextSizeLabels,
  footerTextSizes,
  type FooterText,
} from "@/config/footer-text";
import { Pills } from "./Pills";

type Props = { value: FooterText; onChange: (patch: Partial<FooterText>) => void };

// Color and size of the text in the columns Note, Explore and Connect. The inputs have no form name: the studio sends the whole draft.
export function TextControls({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Column text</span>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Color</span>
        <Pills
          name="footer_text_color"
          items={footerTextColors}
          labels={footerTextColorLabels}
          value={value.color}
          onPick={(color) => onChange({ color })}
        />
        <p className="text-xs text-ink-soft">{footerTextColorHints[value.color]}</p>
        <p className="text-xs text-ink-soft">
          For the headings, texts and links of Note, Explore and Connect. The big name has its own Color below.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Size</span>
        <Pills
          name="footer_text_size"
          items={footerTextSizes}
          labels={footerTextSizeLabels}
          value={value.size}
          onPick={(size) => onChange({ size })}
        />
        <p className="text-xs text-ink-soft">{footerTextSizeHints[value.size]}</p>
      </div>
    </div>
  );
}