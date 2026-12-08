"use client";

import { useEffect, useRef, useState } from "react";
import { Placeholder } from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { articleLimits } from "@/config/article";
import { normalizeHref } from "@/lib/article-doc";
import { cn } from "@/lib/utils";
import type { DocNode } from "@/types/article";
import "@/styles/footnote.css";

type Props = {
  // The formatted note (or null for an old plain note, which is then taken from "note").
  runs: DocNode[] | null;
  note: string;
  onChange: (runs: DocNode[], plain: string) => void;
  onDone: () => void;
  onRemove: () => void;
};

function toDoc(runs: DocNode[] | null, note: string): DocNode {
  const inline: DocNode[] = runs && runs.length > 0 ? runs : note ? [{ type: "text", text: note }] : [];
  return { type: "doc", content: [inline.length > 0 ? { type: "paragraph", content: inline } : { type: "paragraph" }] };
}

function runsOf(json: DocNode): DocNode[] {
  const first = json.content?.[0];
  return (first?.content ?? []).filter((node) => node.type === "text" && Boolean(node.text));
}

type BtnProps = { label: string; active?: boolean; onRun: () => void; children?: React.ReactNode };

// mousedown is cancelled so the click never steals the selection from the note.
function Btn({ label, active = false, onRun, children }: BtnProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onRun}
      className={cn(
        "inline-flex h-8 min-w-8 items-center justify-center px-2 text-sm transition-colors duration-(--dur-base)",
        active ? "bg-ink text-bg" : "hover:bg-ink/10",
      )}
    >
      {children ?? label}
    </button>
  );
}

// The box of a selected footnote: a tiny editor with one paragraph (bold, italic, underline, link).
// The parent gives it a key per footnote, so it starts fresh each time.
export function FootnoteField({ runs, note, onChange, onDone, onRemove }: Props) {
  const changeRef = useRef(onChange);
  const doneRef = useRef(onDone);
  useEffect(() => {
    changeRef.current = onChange;
    doneRef.current = onDone;
  }, [onChange, onDone]);

  const [linkOpen, setLinkOpen] = useState(false);
  const [href, setHref] = useState("");
  const [linkError, setLinkError] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    autofocus: "end",
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        bulletList: false,
        orderedList: false,
        listItem: false,
        listKeymap: false,
        codeBlock: false,
        code: false,
        strike: false,
        horizontalRule: false,
        hardBreak: false,
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: { rel: "noopener noreferrer nofollow", target: "_blank" },
        },
      }),
      Placeholder.configure({ placeholder: "Write the note" }),
    ],
    content: toDoc(runs, note),
    editorProps: {
      attributes: { "aria-label": "Footnote text" },
      // One paragraph only: Enter and Escape finish the note.
      handleKeyDown: (_view, event) => {
        if (event.key === "Enter" || event.key === "Escape") {
          event.preventDefault();
          doneRef.current();
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: ed }) => {
      const found = runsOf(JSON.parse(JSON.stringify(ed.getJSON())) as DocNode);
      const plain = found.map((run) => run.text ?? "").join("");
      if (plain.length > articleLimits.footnote) {
        ed.commands.undo();
        return;
      }
      changeRef.current(found, plain.trim());
    },
  });

  if (!editor) return <div className="h-8 w-72" />;

  function openLink() {
    const current = editor?.getAttributes("link").href;
    setHref(typeof current === "string" ? current : "");
    setLinkError(false);
    setLinkOpen(true);
  }

  function applyLink() {
    if (!editor) return;
    const value = href.trim();
    if (value === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkOpen(false);
      return;
    }
    const clean = normalizeHref(value);
    if (!clean) {
      setLinkError(true);
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: clean }).run();
    setLinkOpen(false);
  }

  return (
    <>
      <div className={cn("fn-field max-h-28 w-72 overflow-y-auto px-3 py-1.5", linkOpen && "hidden")}>
        <EditorContent editor={editor} />
      </div>
      {linkOpen ? (
        <>
          <input
            autoFocus
            value={href}
            onChange={(e) => {
              setHref(e.target.value);
              setLinkError(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
              if (e.key === "Escape") setLinkOpen(false);
            }}
            placeholder="https://"
            aria-label="Link address"
            aria-invalid={linkError}
            className="w-48 bg-transparent px-3 py-1.5 text-sm text-ink outline-none placeholder:text-ink-soft"
          />
          {linkError && <span className="pr-2 text-xs">Not a link</span>}
          <Btn label="Apply" onRun={applyLink} />
          <Btn label="Cancel" onRun={() => setLinkOpen(false)} />
        </>
      ) : (
        <>
          <Btn label="Bold" active={editor.isActive("bold")} onRun={() => editor.chain().focus().toggleBold().run()}>
            <span className="font-bold">B</span>
          </Btn>
          <Btn label="Italic" active={editor.isActive("italic")} onRun={() => editor.chain().focus().toggleItalic().run()}>
            <span className="font-display italic">I</span>
          </Btn>
          <Btn
            label="Underline"
            active={editor.isActive("underline")}
            onRun={() => editor.chain().focus().toggleUnderline().run()}
          >
            <span className="underline underline-offset-2">U</span>
          </Btn>
          <Btn label="Link" active={editor.isActive("link")} onRun={openLink} />
          <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />
          <Btn label="Done" onRun={() => onDone()} />
          <Btn label="Remove" onRun={onRemove} />
        </>
      )}
    </>
  );
}