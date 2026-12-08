"use client";

import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { NodeSelection } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/react";
import { BubbleMenu, FloatingMenu } from "@tiptap/react/menus";
import { articleLimits } from "@/config/article";
import { highlightColors, normalizeHref } from "@/lib/article-doc";
import { cn } from "@/lib/utils";
import type { DocNode } from "@/types/article";
import { FootnoteField } from "./FootnoteField";

type BubbleProps = ComponentProps<typeof BubbleMenu>;
type FloatingProps = ComponentProps<typeof FloatingMenu>;

const mathTypes = ["inlineMath", "blockMath"];

// These must stay OUTSIDE the component: new objects on every render make the menus re-register in a loop.
const bubbleOptions: BubbleProps["options"] = { placement: "top", offset: 8 };

// The bubble shows over selected text, and over a selected footnote marker or formula (to edit it).
// It stays away from code blocks, where text marks do not exist.
const showBubble: BubbleProps["shouldShow"] = ({ state }) => {
  const { selection } = state;
  if (selection instanceof NodeSelection) {
    const name = selection.node.type.name;
    return name === "footnote" || mathTypes.includes(name);
  }
  if (selection.$from.parent.type.name === "codeBlock") return false;
  const { from, to } = selection;
  return from !== to && state.doc.textBetween(from, to).length > 0;
};

// The table menu shows when the cursor sits in a table (a text selection shows the text menu instead).
const showTableMenu: BubbleProps["shouldShow"] = ({ editor, state }) =>
  editor.isActive("table") && state.selection.empty;

const swatches: Record<string, string> = {
  yellow: "rgba(255, 214, 10, 0.75)",
  green: "rgba(52, 199, 89, 0.75)",
  blue: "rgba(10, 132, 255, 0.75)",
  pink: "rgba(255, 55, 140, 0.75)",
};
const floatingOptions: FloatingProps["options"] = { placement: "left", offset: 12, shift: { padding: 4 } };
const showFloating: FloatingProps["shouldShow"] = ({ state }) => {
  const { $anchor, empty } = state.selection;
  return empty && $anchor.depth === 1 && $anchor.parent.type.name === "paragraph" && $anchor.parent.content.size === 0;
};

// Shortcuts that really exist (Tiptap's own, plus Mod+Alt+F for footnotes).
const hints = {
  bold: "Mod+B",
  italic: "Mod+I",
  underline: "Mod+U",
  mark: "Mod+Shift+H",
  paragraph: "Mod+Alt+0",
  h2: "Mod+Alt+2",
  h3: "Mod+Alt+3",
  quote: "Mod+Shift+B",
  bullet: "Mod+Shift+8",
  ordered: "Mod+Shift+7",
  superscript: "Mod+.",
  note: "Mod+Alt+F",
} as const;

// "Mod+Alt+F" becomes "Ctrl+Alt+F", or the Mac symbols. Only called while drawing menus (browser only).
function keys(combo: string): string {
  const mac = /Mac|iPhone|iPad/i.test(navigator.userAgent);
  const names: Record<string, string> = mac
    ? { Mod: "\u2318", Alt: "\u2325", Shift: "\u21E7" }
    : { Mod: "Ctrl", Alt: "Alt", Shift: "Shift" };
  return combo
    .split("+")
    .map((part) => names[part] ?? part)
    .join(mac ? "" : "+");
}

// One look for every floating surface: light, square, thin ink line (like the theme switch).
const surface = "border border-ink bg-bg text-ink";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

type ToolProps = { label: string; hint?: string; active?: boolean; onRun: () => void; children?: ReactNode };

// mousedown is cancelled so the click never steals the text selection from the editor.
function Tool({ label, hint, active = false, onRun, children }: ToolProps) {
  const title = hint ? `${label} (${keys(hint)})` : label;
  return (
    <button
      type="button"
      title={title}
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

function Divider() {
  return <span className="mx-1 h-5 w-px bg-line" aria-hidden="true" />;
}

type RowProps = { label: string; hint?: string; active?: boolean; onRun: () => void };

function Row({ label, hint, active = false, onRun }: RowProps) {
  return (
    <button
      type="button"
      role="menuitem"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onRun}
      className="flex items-center justify-between gap-6 px-3 py-1.5 text-left text-sm hover:bg-ink/10"
    >
      <span className={cn(active && "font-semibold")}>{label}</span>
      {hint && <span className="font-mono text-[10px] text-ink-soft">{keys(hint)}</span>}
    </button>
  );
}

// A small list that opens under a toolbar button.
function Menu({ children }: { children: ReactNode }) {
  return (
    <div role="menu" className={cn("absolute left-0 top-full z-10 mt-1 flex min-w-52 flex-col py-1", surface)}>
      {children}
    </div>
  );
}

type MathFieldProps = { initial: string; onApply: (latex: string) => void; onRemove: () => void };

// The LaTeX box for a selected formula. The parent gives it a key per formula, so it starts fresh each time.
function MathField({ initial, onApply, onRemove }: MathFieldProps) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <input
        autoFocus
        value={value}
        maxLength={articleLimits.latex}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "Escape") {
            e.preventDefault();
            onApply(value);
          }
        }}
        placeholder="LaTeX, for example \frac{a}{b}"
        aria-label="Formula (LaTeX)"
        spellCheck={false}
        className="w-80 bg-transparent px-3 py-1.5 font-mono text-sm text-ink outline-none placeholder:text-ink-soft"
      />
      <Tool label="Apply" onRun={() => onApply(value)} />
      <Tool label="Remove" onRun={onRemove} />
    </>
  );
}

// How many rows and columns the table under the cursor has (null = not in a table).
function tableSize(editor: Editor): { rows: number; cols: number } | null {
  const { $from } = editor.state.selection;
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth);
    if (node.type.name === "table") return { rows: node.childCount, cols: node.firstChild?.childCount ?? 0 };
  }
  return null;
}

type Panel = "link" | "mark" | "block" | "more" | null;

// The menu over selected text, the table menu, and the menu on an empty line.
export function EditorMenus({ editor, onPickImage }: { editor: Editor; onPickImage: () => void }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [href, setHref] = useState("");
  const [linkError, setLinkError] = useState(false);
  const [plusOpen, setPlusOpen] = useState(false);

  useEffect(() => {
    const close = () => {
      setPanel(null);
      setPlusOpen(false);
    };
    editor.on("selectionUpdate", close);
    editor.on("update", close);
    return () => {
      editor.off("selectionUpdate", close);
      editor.off("update", close);
    };
  }, [editor]);

  function openLink() {
    const current = editor.getAttributes("link").href;
    setHref(typeof current === "string" ? current : "");
    setLinkError(false);
    setPanel("link");
  }

  function applyLink() {
    const value = href.trim();
    if (value === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setPanel(null);
      return;
    }
    const clean = normalizeHref(value);
    if (!clean) {
      setLinkError(true);
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: clean }).run();
    setPanel(null);
  }

  function applyMarker(color: string | null) {
    const chain = editor.chain().focus();
    if (color === null || editor.isActive("highlight", { color })) chain.unsetHighlight().run();
    else chain.setHighlight({ color }).run();
    setPanel(null);
  }

  // Right to left (Arabic) for the paragraph or heading the selection is in.
  function toggleRtl() {
    const type = editor.isActive("heading") ? "heading" : "paragraph";
    const rtl = editor.getAttributes(type).dir === "rtl";
    editor.chain().focus().updateAttributes(type, { dir: rtl ? null : "rtl" }).run();
  }

  // The marker goes after the selected text, and is selected so its note box opens at once.
  function insertFootnote() {
    const to = editor.state.selection.to;
    editor.chain().focus().insertContentAt(to, { type: "footnote", attrs: { note: "" } }).setNodeSelection(to).run();
  }

  // An inline formula goes after the selected text, selected so its LaTeX box opens at once.
  function insertInlineMath() {
    const to = editor.state.selection.to;
    editor.chain().focus().insertContentAt(to, { type: "inlineMath", attrs: { latex: "x" } }).setNodeSelection(to).run();
  }

  // A formula on its own line replaces the empty paragraph the "+" button belongs to.
  function insertBlockMath() {
    const { $from } = editor.state.selection;
    const from = $from.before();
    editor
      .chain()
      .focus()
      .insertContentAt({ from, to: $from.after() }, { type: "blockMath", attrs: { latex: "x = y" } })
      .setNodeSelection(from)
      .run();
  }

  const selection = editor.state.selection;
  const selectedNode = selection instanceof NodeSelection ? selection.node : null;

  const footnoteOn = selectedNode?.type.name === "footnote";
  const rawNote: unknown = footnoteOn ? selectedNode?.attrs.note : "";
  const noteText = typeof rawNote === "string" ? rawNote : "";
  const rawRuns: unknown = footnoteOn ? selectedNode?.attrs.runs : null;
  const noteRuns = Array.isArray(rawRuns) ? (rawRuns as DocNode[]) : null;

  const mathNode = selectedNode && mathTypes.includes(selectedNode.type.name) ? selectedNode : null;
  const rawLatex: unknown = mathNode?.attrs.latex;
  const mathLatex = typeof rawLatex === "string" ? rawLatex : "";

  function setNote(runs: DocNode[], plain: string) {
    editor
      .chain()
      .updateAttributes("footnote", { note: plain, runs: runs.length > 0 ? runs : null })
      .run();
  }

  function finishNote() {
    editor.chain().focus().setTextSelection(editor.state.selection.to).run();
  }

  function removeSelected() {
    editor.chain().focus().deleteSelection().run();
  }

  function applyMath(latex: string) {
    if (!mathNode) return;
    const text = latex.trim();
    if (text === "") {
      removeSelected();
      return;
    }
    if (mathNode.type.name === "blockMath") {
      editor.chain().focus().updateBlockMath({ latex: text }).run();
    } else {
      const to = editor.state.selection.to;
      editor.chain().focus().updateInlineMath({ latex: text }).setTextSelection(to).run();
    }
  }

  const size = tableSize(editor);
  const canAddRow = !size || size.rows < articleLimits.tableRows;
  const canAddCol = !size || size.cols < articleLimits.tableCols;

  const rtl = editor.getAttributes("paragraph").dir === "rtl" || editor.getAttributes("heading").dir === "rtl";
  const pick = (run: () => void) => () => {
    run();
    setPanel(null);
  };

  // What the "+" button offers. New block types are added here.
  const inserts: { label: string; title?: string; run: () => void }[] = [
    { label: "H2", title: "Heading", run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "H3", title: "Subheading", run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: "Quote", run: () => editor.chain().focus().toggleBlockquote().run() },
    { label: "List", title: "Bulleted list", run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "1. List", title: "Numbered list", run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "Image", title: "Insert picture", run: onPickImage },
    {
      label: "Table",
      title: "Insert table",
      run: () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    },
    { label: "Code", title: "Code block", run: () => editor.chain().focus().toggleCodeBlock().run() },
    { label: "Math", title: "Formula on its own line", run: insertBlockMath },
    { label: "* * *", title: "Divider", run: () => editor.chain().focus().setHorizontalRule().run() },
  ];

  return (
    <>
      <BubbleMenu editor={editor} options={bubbleOptions} shouldShow={showBubble}>
        <div role="toolbar" aria-label="Text formatting" className={cn("flex items-center", surface)}>
          {footnoteOn ? (
            <FootnoteField
              key={selection.from}
              runs={noteRuns}
              note={noteText}
              onChange={setNote}
              onDone={finishNote}
              onRemove={removeSelected}
            />
          ) : mathNode ? (
            <MathField key={selection.from} initial={mathLatex} onApply={applyMath} onRemove={removeSelected} />
          ) : panel === "mark" ? (
            <>
              <span className="px-2 font-mono text-[10px] uppercase tracking-widest text-ink-soft">Mark</span>
              {highlightColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  title={`Highlight ${color}`}
                  aria-label={`Highlight ${color}`}
                  aria-pressed={editor.isActive("highlight", { color })}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applyMarker(color)}
                  className={cn(
                    "mx-0.5 my-1.5 size-5 border border-ink",
                    editor.isActive("highlight", { color }) && "outline outline-2 outline-offset-1 outline-ink",
                  )}
                  style={{ backgroundColor: swatches[color] }}
                />
              ))}
              <Divider />
              <Tool label="None" onRun={() => applyMarker(null)} />
              <Tool label="Back" onRun={() => setPanel(null)} />
            </>
          ) : panel === "link" ? (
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
                  if (e.key === "Escape") setPanel(null);
                }}
                placeholder="https://"
                aria-label="Link address"
                aria-invalid={linkError}
                className="w-56 bg-transparent px-3 py-1.5 text-sm text-ink outline-none placeholder:text-ink-soft"
              />
              {linkError && <span className="pr-2 text-xs">Not a link</span>}
              <Tool label="Apply" onRun={applyLink} />
              {editor.isActive("link") && (
                <Tool
                  label="Remove"
                  onRun={() => {
                    editor.chain().focus().extendMarkRange("link").unsetLink().run();
                    setPanel(null);
                  }}
                />
              )}
            </>
          ) : (
            <>
              <Tool label="Bold" hint={hints.bold} active={editor.isActive("bold")} onRun={() => editor.chain().focus().toggleBold().run()}>
                <span className="font-bold">B</span>
              </Tool>
              <Tool label="Italic" hint={hints.italic} active={editor.isActive("italic")} onRun={() => editor.chain().focus().toggleItalic().run()}>
                <span className="font-display italic">I</span>
              </Tool>
              <Tool label="Underline" hint={hints.underline} active={editor.isActive("underline")} onRun={() => editor.chain().focus().toggleUnderline().run()}>
                <span className="underline underline-offset-2">U</span>
              </Tool>
              <Tool label="Link" active={editor.isActive("link")} onRun={openLink}>
                <Icon>
                  <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
                  <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
                </Icon>
              </Tool>
              <Tool label="Highlight" hint={hints.mark} active={editor.isActive("highlight")} onRun={() => setPanel("mark")}>
                <Icon>
                  <path d="M9 11l6 6M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16l-1 4z" />
                  <path d="M13 21h8" />
                </Icon>
              </Tool>
              <Divider />
              <div className="relative">
                <Tool label="Block type" active={panel === "block"} onRun={() => setPanel(panel === "block" ? null : "block")}>
                  <span className="font-display text-base leading-none">Aa</span>
                </Tool>
                {panel === "block" && (
                  <Menu>
                    <Row label="Paragraph" hint={hints.paragraph} active={editor.isActive("paragraph") && !rtl} onRun={pick(() => editor.chain().focus().setParagraph().run())} />
                    <Row label="Heading" hint={hints.h2} active={editor.isActive("heading", { level: 2 })} onRun={pick(() => editor.chain().focus().toggleHeading({ level: 2 }).run())} />
                    <Row label="Subheading" hint={hints.h3} active={editor.isActive("heading", { level: 3 })} onRun={pick(() => editor.chain().focus().toggleHeading({ level: 3 }).run())} />
                    <Row label="Quote" hint={hints.quote} active={editor.isActive("blockquote")} onRun={pick(() => editor.chain().focus().toggleBlockquote().run())} />
                    <Row label="Bulleted list" hint={hints.bullet} active={editor.isActive("bulletList")} onRun={pick(() => editor.chain().focus().toggleBulletList().run())} />
                    <Row label="Numbered list" hint={hints.ordered} active={editor.isActive("orderedList")} onRun={pick(() => editor.chain().focus().toggleOrderedList().run())} />
                    <Row label="Right to left (Arabic)" active={rtl} onRun={pick(toggleRtl)} />
                  </Menu>
                )}
              </div>
              <div className="relative">
                <Tool label="More" active={panel === "more"} onRun={() => setPanel(panel === "more" ? null : "more")}>
                  <Icon>
                    <circle cx="5" cy="12" r="1" />
                    <circle cx="12" cy="12" r="1" />
                    <circle cx="19" cy="12" r="1" />
                  </Icon>
                </Tool>
                {panel === "more" && (
                  <Menu>
                    <Row label="Footnote" hint={hints.note} onRun={pick(insertFootnote)} />
                    <Row label="Superscript" hint={hints.superscript} active={editor.isActive("superscript")} onRun={pick(() => editor.chain().focus().toggleSuperscript().run())} />
                    <Row label="Formula inside the text" onRun={pick(insertInlineMath)} />
                  </Menu>
                )}
              </div>
            </>
          )}
        </div>
      </BubbleMenu>

      <BubbleMenu editor={editor} pluginKey="tableMenu" options={bubbleOptions} shouldShow={showTableMenu}>
        <div role="toolbar" aria-label="Table" className={cn("flex items-center", surface)}>
          {canAddRow && <Tool label="+ Row" onRun={() => editor.chain().focus().addRowAfter().run()} />}
          <Tool label="- Row" onRun={() => editor.chain().focus().deleteRow().run()} />
          {canAddCol && <Tool label="+ Col" onRun={() => editor.chain().focus().addColumnAfter().run()} />}
          <Tool label="- Col" onRun={() => editor.chain().focus().deleteColumn().run()} />
          <Divider />
          <Tool label="Header" onRun={() => editor.chain().focus().toggleHeaderRow().run()} />
          <Tool label="Delete table" onRun={() => editor.chain().focus().deleteTable().run()} />
        </div>
      </BubbleMenu>

      <FloatingMenu editor={editor} options={floatingOptions} shouldShow={showFloating}>
        <div className="relative flex items-center">
          <button
            type="button"
            title="Add block"
            aria-label="Add block"
            aria-expanded={plusOpen}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setPlusOpen((open) => !open)}
            className={cn(
              "flex size-8 items-center justify-center border border-line bg-bg text-xl leading-none text-ink-soft transition-transform hover:border-ink hover:text-ink",
              plusOpen && "rotate-45 border-ink text-ink",
            )}
          >
            +
          </button>
          {plusOpen && (
            <div
              role="toolbar"
              aria-label="Insert"
              className={cn("absolute left-full top-1/2 ml-2 flex -translate-y-1/2 items-center whitespace-nowrap", surface)}
            >
              {inserts.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  title={item.title ?? item.label}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    item.run();
                    setPlusOpen(false);
                  }}
                  className="px-2.5 py-1.5 text-sm hover:bg-ink/10"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </FloatingMenu>
    </>
  );
}