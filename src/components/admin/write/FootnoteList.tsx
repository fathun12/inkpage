"use client";

import type { ReactNode } from "react";
import type { Editor } from "@tiptap/react";
import type { DocMark, DocNode } from "@/types/article";

type Entry = { pos: number; note: string; runs: DocNode[] | null };

// Every footnote marker of the document, in reading order (the same order as the numbers in the text).
function entriesOf(editor: Editor): Entry[] {
  const out: Entry[] = [];
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name !== "footnote") return true;
    const rawNote: unknown = node.attrs.note;
    const rawRuns: unknown = node.attrs.runs;
    out.push({
      pos,
      note: typeof rawNote === "string" ? rawNote : "",
      runs: Array.isArray(rawRuns) ? (rawRuns as DocNode[]) : null,
    });
    return false;
  });
  return out;
}

// A link is only underlined here: the whole line is a button, and a link inside a button is not allowed.
function wrap(node: ReactNode, mark: DocMark, key: string): ReactNode {
  switch (mark.type) {
    case "bold":
      return <strong key={key}>{node}</strong>;
    case "italic":
      return <em key={key}>{node}</em>;
    case "underline":
      return <u key={key}>{node}</u>;
    case "link":
      return (
        <span key={key} className="underline underline-offset-2">
          {node}
        </span>
      );
    default:
      return node;
  }
}

function runsOf(runs: DocNode[]): ReactNode[] {
  return runs.map((run, i) => (run.marks ?? []).reduce<ReactNode>((acc, mark, j) => wrap(acc, mark, `${i}.${j}`), run.text ?? ""));
}

// The footnotes of the article under the text, like the reader shows them. It follows the text while you type.
// A click on a line selects its marker in the text, which opens the box to edit the note.
export function FootnoteList({ editor }: { editor: Editor }) {
  const entries = entriesOf(editor);
  if (entries.length === 0) return null;
  return (
    <aside className="article-notes" aria-label="Footnotes">
      <ol>
        {entries.map((entry) => (
          <li key={entry.pos}>
            <button
              type="button"
              title="Edit this footnote"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor.chain().focus().setNodeSelection(entry.pos).scrollIntoView().run()}
              className="block w-full cursor-pointer text-left hover:text-ink"
            >
              {entry.runs && entry.runs.length > 0 ? (
                runsOf(entry.runs)
              ) : entry.note ? (
                entry.note
              ) : (
                <span className="opacity-60">Empty note. Click to write it.</span>
              )}
            </button>
          </li>
        ))}
      </ol>
    </aside>
  );
}