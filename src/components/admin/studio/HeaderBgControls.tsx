// INKPAGE: controls of the header background (Customize, Bars & footer, Header background).
import { animations } from "@/components/site/footer/bg/registry";
import { headerBgModeLabels, headerBgModes, type HeaderBg } from "@/config/header-bg";
import { Pills } from "./footer/Pills";

type Props = { value: HeaderBg; onChange: (patch: Partial<HeaderBg>) => void };

const animationIds = Object.keys(animations);
const animationLabels: Record<string, string> = Object.fromEntries(
  animationIds.map((id) => [id, animations[id].label]),
);

export function HeaderBgControls({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <Pills
        name="header_bg_mode"
        items={headerBgModes}
        labels={headerBgModeLabels}
        value={value.mode}
        onPick={(mode) =>
          onChange(
            mode === "animated" && !animationIds.includes(value.animation) && animationIds[0]
              ? { mode, animation: animationIds[0] }
              : { mode },
          )
        }
      />
      {value.mode === "color" && <p className="text-xs text-ink-soft">The flat bar (the original).</p>}
      {value.mode === "animated" && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink-soft">Animation</span>
          {animationIds.length > 0 ? (
            <Pills
              name="header_bg_animation"
              items={animationIds}
              labels={animationLabels}
              value={value.animation}
              onPick={(animation) => onChange({ animation })}
            />
          ) : (
            <p className="text-xs text-ink-soft">No animation is installed yet. Until then the bar stays flat.</p>
          )}
          <p className="text-xs text-ink-soft">
            The same animations as the footer, with their own choice. The animation starts after the page has loaded
            and pauses while the bar is out of the screen.
          </p>
        </div>
      )}
      {value.mode === "media" && (
        <p className="text-xs text-ink-soft">
          Upload the picture, GIF or video in Admin, Pages, Home tab, Header background, then Save. Until then the bar
          stays flat. A video is silent, loops, and plays only while the bar is on the screen.
        </p>
      )}
    </div>
  );
}