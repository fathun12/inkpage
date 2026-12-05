// Swap text: the text rolls up and an identical copy takes its place. Pure CSS (footer-links.css).
// The first copy is the real text; the second is decorative.
export function Swap({ text }: { text: string }) {
  return (
    <span className="fl-swap">
      <span className="fl-swap-a">{text}</span>
      <span className="fl-swap-b" aria-hidden>
        {text}
      </span>
    </span>
  );
}