"use client";

import { useEffect, useRef, useState } from "react";
import { Placeholder } from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { articleLimits } from "@/config/article";
import { normalizeHref } from "@/lib/article-doc";
import { cn } from "@/lib/utils";
import type { DocNode } from "@/types/article";
import { Divider, Glyph, Tool, fieldClass, hints } from "./ToolbarBits";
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

// The box of a selected footnote: a tiny editor with one paragraph (bold, italic, underline, link).
// The parent gives it a key per footnote, so it starts fresh each time. Icons only; the names are tooltips.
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

  if (!editor) return <div className="h-8 w-64" />;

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
      <div className={cn("fn-field max-h-28 w-64 overflow-y-auto rounded-lg bg-highlight px-3 py-1.5", linkOpen && "hidden")}>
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
            className={cn(fieldClass, "w-48", linkError && "outline outline-1 outline-accent")}
          />
          <Tool label="Apply link" onRun={applyLink}>
            <Glyph name="check" />
          </Tool>
          <Tool label="Close" onRun={() => setLinkOpen(false)}>
            <Glyph name="close" />
          </Tool>
        </>
      ) : (
        <>
          <Tool label="Bold" hint={hints.bold} active={editor.isActive("bold")} onRun={() => editor.chain().focus().toggleBold().run()}>
            <Glyph name="bold" />
          </Tool>
          <Tool label="Italic" hint={hints.italic} active={editor.isActive("italic")} onRun={() => editor.chain().focus().toggleItalic().run()}>
            <Glyph name="italic" />
          </Tool>
          <Tool label="Underline" hint={hints.underline} active={editor.isActive("underline")} onRun={() => editor.chain().focus().toggleUnderline().run()}>
            <Glyph name="underline" />
          </Tool>
          <Tool label="Link" active={editor.isActive("link")} onRun={openLink}>
            <Glyph name="link" />
          </Tool>
          <Divider />
          <Tool label="Done" onRun={() => onDone()}>
            <Glyph name="check" />
          </Tool>
          <Tool label="Remove footnote" onRun={onRemove}>
            <Glyph name="trash" />
          </Tool>
        </>
      )}
    </>
  );
}