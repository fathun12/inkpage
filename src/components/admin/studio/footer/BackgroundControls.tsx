import { animations } from "@/components/site/footer/bg/registry";
import {
  footerBgModeLabels,
  footerBgModes,
  footerBgReady,
  footerBgSourceHints,
  footerBgSourceLabels,
  footerBgSources,
  type FooterBg,
} from "@/config/footer-bg";
import { Pills } from "./Pills";

type Props = { value: FooterBg; onChange: (patch: Partial<FooterBg>) => void };

const animationIds = Object.keys(animations);
const animationLabels: Record<string, string> = Object.fromEntries(
  animationIds.map((id) => [id, animations[id].label]),
);

// Background of the footer: Color and Animated (an animation from its own file). Media appears here when it is ready.
export function BackgroundControls({ value, onChange }: Props) {
  const modes = footerBgModes.filter((m) => footerBgReady.includes(m));
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Background</span>
      {modes.length > 1 && (
        <Pills
          name="footer_bg_mode"
          items={modes}
          labels={footerBgModeLabels}
          value={value.mode}
          onPick={(mode) =>
            onChange(
              mode === "animated" && !animationIds.includes(value.animation) && animationIds[0]
                ? { mode, animation: animationIds[0] }
                : { mode },
            )
          }
        />
      )}
      {value.mode === "animated" && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink-soft">Animation</span>
          {animationIds.length > 0 ? (
            <Pills
              name="footer_bg_animation"
              items={animationIds}
              labels={animationLabels}
              value={value.animation}
              onPick={(animation) => onChange({ animation })}
            />
          ) : (
            <p className="text-xs text-ink-soft">
              No animation is installed yet. Each animation is one file in components/site/footer/bg/ plus one line in
              registry.ts. Until then the footer shows its flat color.
            </p>
          )}
        </div>
      )}
      {value.mode === "media" && (
        <p className="text-xs text-ink-soft">
          Upload the picture, GIF or video in Admin, Pages, Footer tab (Background media), then Save. Until then the
          footer shows its flat color. A video is silent, loops, and plays only while the footer is on the screen.
        </p>
      )}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">{value.mode === "color" ? "Color" : "Base color"}</span>
        <Pills
          name="footer_bg_source"
          items={footerBgSources}
          labels={footerBgSourceLabels}
          value={value.source}
          onPick={(source) => onChange({ source })}
        />
        <p className="text-xs text-ink-soft">{footerBgSourceHints[value.source]}</p>
      </div>
    </div>
  );
}