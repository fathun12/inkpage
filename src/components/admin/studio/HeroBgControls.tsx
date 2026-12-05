// INKPAGE: controls of the hero background (Customize, Home, Hero background). Same shape as the footer background.
import { animations } from "@/components/site/footer/bg/registry";
import {
  heroBgModeLabels,
  heroBgModes,
  heroBgSourceLabels,
  heroBgSources,
  type HeroBg,
} from "@/config/hero-bg";
import { Pills } from "./footer/Pills";

type Props = { value: HeroBg; onChange: (patch: Partial<HeroBg>) => void };

const animationIds = Object.keys(animations);
const animationLabels: Record<string, string> = Object.fromEntries(
  animationIds.map((id) => [id, animations[id].label]),
);

export function HeroBgControls({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <Pills
        name="hero_bg_mode"
        items={heroBgModes}
        labels={heroBgModeLabels}
        value={value.mode}
        onPick={(mode) =>
          onChange(
            mode === "animated" && !animationIds.includes(value.animation) && animationIds[0]
              ? { mode, animation: animationIds[0] }
              : { mode },
          )
        }
      />
      {value.mode === "media" && (
        <p className="text-xs text-ink-soft">
          The photos and videos of the hero (the original). Upload them in Admin, Pages, Home tab, Hero.
        </p>
      )}
      {value.mode === "animated" && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink-soft">Animation</span>
          {animationIds.length > 0 ? (
            <Pills
              name="hero_bg_animation"
              items={animationIds}
              labels={animationLabels}
              value={value.animation}
              onPick={(animation) => onChange({ animation })}
            />
          ) : (
            <p className="text-xs text-ink-soft">No animation is installed yet. The hero shows its flat color.</p>
          )}
          <p className="text-xs text-ink-soft">
            The same animations as the footer, with their own choice. It starts after the page has loaded.
          </p>
        </div>
      )}
      {value.mode !== "media" && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink-soft">{value.mode === "color" ? "Color" : "Base color"}</span>
          <Pills
            name="hero_bg_source"
            items={heroBgSources}
            labels={heroBgSourceLabels}
            value={value.source}
            onPick={(source) => onChange({ source })}
          />
          <p className="text-xs text-ink-soft">
            The colors come from the Colors panel. The hero text and the dark overlay follow it. Your photos and videos
            stay saved: choose Media to bring them back.
          </p>
        </div>
      )}
    </div>
  );
}