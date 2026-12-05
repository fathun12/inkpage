import type { CSSProperties } from "react";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz23456789";
const LETTER = /[\p{L}\p{N}]/u;
const ROLL = 3; // random glyphs a letter passes before it lands (the strip is: real, ROLL random, real)

// The same "random" glyphs on the server and in the browser (no Math.random), so the page never mismatches.
function pick(i: number, k: number, code: number): string {
  return GLYPHS[(i * 11 + k * 17 + code * 7) % GLYPHS.length];
}

// Glyph lottery: on hover every letter rolls like a lottery drum and lands on the right letter, one after the
// other from left to right. Pure CSS (footer-links.css), no script. The real text is read by screen readers;
// the drums are decorative (aria-hidden).
export function Lottery({ text }: { text: string }) {
  const tokens = text.split(/(\s+)/);
  const starts = tokens.reduce<number[]>((acc, t, k) => {
    acc.push(k === 0 ? 0 : acc[k - 1] + Array.from(tokens[k - 1]).length);
    return acc;
  }, []);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {tokens.map((token, k) =>
          /^\s+$/.test(token) ? (
            " "
          ) : (
            <span key={k} className="fl-lot-w">
              {Array.from(token).map((c, j) => {
                const i = starts[k] + j;
                if (!LETTER.test(c)) return c;
                const code = c.codePointAt(0) ?? 0;
                return (
                  <span key={j} className="fl-lot-c" style={{ "--i": i, "--r": ROLL + 1 } as CSSProperties}>
                    <span className="fl-lot-z">{c}</span>
                    <span className="fl-lot-s">
                      <span>{c}</span>
                      {Array.from({ length: ROLL }, (_, n) => (
                        <span key={n}>{pick(i, n, code)}</span>
                      ))}
                      <span>{c}</span>
                    </span>
                  </span>
                );
              })}
            </span>
          ),
        )}
      </span>
    </>
  );
}