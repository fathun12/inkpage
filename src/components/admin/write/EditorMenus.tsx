"use client";

import { useEffect, useState, type ComponentProps, type CSSProperties } from "react";
import { NodeSelection } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/react";
import { BubbleMenu, FloatingMenu } from "@tiptap/react/menus";
import { articleLimits } from "@/config/article";
import { highlightColors, normalizeHref } from "@/lib/article-doc";
import { cn } from "@/lib/utils";
import type { DocNode } from "@/types/article";
import { FootnoteField } from "./FootnoteField";
import { Divider, Glyph, Pop, Swatch, Tool, barClass, fieldClass, hints, markColors } from "./ToolbarBits";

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

const floatingOptions: FloatingProps["options"] = { placement: "left", offset: 12, shift: { padding: 4 } };
const showFloating: FloatingProps["shouldShow"] = ({ state }) => {
  const { $anchor, empty } = state.selection;
  return empty && $anchor.depth === 1 && $anchor.parent.type.name === "paragraph" && $anchor.parent.content.size === 0;
};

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
        className={cn(fieldClass, "w-72 font-mono")}
      />
      <Tool label="Apply" onRun={() => onApply(value)}>
        <Glyph name="check" />
      </Tool>
      <Tool label="Remove formula" onRun={onRemove}>
        <Glyph name="trash" />
      </Tool>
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

// The menu over selected text, the table menu, and the menu on an empty line. Icons only; the names are tooltips.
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

  // Changing the attributes replaces the marker, and a replaced node loses its selection (the cursor drops next
  // to it and this menu would close). The selection is put back on the marker in the same step.
  function setNote(runs: DocNode[], plain: string) {
    const sel = editor.state.selection;
    if (!(sel instanceof NodeSelection) || sel.node.type.name !== "footnote") return;
    editor
      .chain()
      .updateAttributes("footnote", { note: plain, runs: runs.length > 0 ? runs : null })
      .setNodeSelection(sel.from)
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
  const inserts: { label: string; icon: ComponentProps<typeof Glyph>["name"]; run: () => void }[] = [
    { label: "Heading", icon: "h2", run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "Subheading", icon: "h3", run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: "Quote", icon: "quote", run: () => editor.chain().focus().toggleBlockquote().run() },
    { label: "Bulleted list", icon: "bullets", run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "Numbered list", icon: "numbers", run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "Picture", icon: "image", run: onPickImage },
    {
      label: "Table",
      icon: "table",
      run: () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    },
    { label: "Code block", icon: "code", run: () => editor.chain().focus().toggleCodeBlock().run() },
    { label: "Formula on its own line", icon: "sigma", run: insertBlockMath },
    { label: "Divider", icon: "divider", run: () => editor.chain().focus().setHorizontalRule().run() },
  ];

  return (
    <>
      <BubbleMenu editor={editor} options={bubbleOptions} shouldShow={showBubble}>
        <div role="toolbar" aria-label="Text formatting" data-note={footnoteOn ? "" : undefined} className={barClass}>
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
              <span className="grid size-8 place-items-center text-ink-soft">
                <Glyph name="marker" />
              </span>
              {highlightColors.map((color) => (
                <Swatch
                  key={color}
                  label={`Highlight ${color}`}
                  color={markColors[color]}
                  active={editor.isActive("highlight", { color })}
                  onRun={() => applyMarker(color)}
                />
              ))}
              <Tool label="Remove highlight" onRun={() => applyMarker(null)}>
                <Glyph name="eraser" />
              </Tool>
              <Divider />
              <Tool label="Close" onRun={() => setPanel(null)}>
                <Glyph name="close" />
              </Tool>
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
                className={cn(fieldClass, "w-56", linkError && "outline outline-1 outline-accent")}
              />
              <Tool label="Apply link" onRun={applyLink}>
                <Glyph name="check" />
              </Tool>
              {editor.isActive("link") && (
                <Tool
                  label="Remove link"
                  onRun={() => {
                    editor.chain().focus().extendMarkRange("link").unsetLink().run();
                    setPanel(null);
                  }}
                >
                  <Glyph name="trash" />
                </Tool>
              )}
              <Tool label="Close" onRun={() => setPanel(null)}>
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
              <Tool label="Highlight" hint={hints.mark} active={editor.isActive("highlight")} onRun={() => setPanel("mark")}>
                <Glyph name="marker" />
              </Tool>
              <Divider />
              <div className="relative">
                <Tool label="Block type" active={panel === "block"} onRun={() => setPanel(panel === "block" ? null : "block")}>
                  <Glyph name="pilcrow" />
                </Tool>
                {panel === "block" && (
                  <Pop label="Block type">
                    <Tool label="Paragraph" hint={hints.paragraph} active={editor.isActive("paragraph") && !rtl} onRun={pick(() => editor.chain().focus().setParagraph().run())}>
                      <Glyph name="text" />
                    </Tool>
                    <Tool label="Heading" hint={hints.h2} active={editor.isActive("heading", { level: 2 })} onRun={pick(() => editor.chain().focus().toggleHeading({ level: 2 }).run())}>
                      <Glyph name="h2" />
                    </Tool>
                    <Tool label="Subheading" hint={hints.h3} active={editor.isActive("heading", { level: 3 })} onRun={pick(() => editor.chain().focus().toggleHeading({ level: 3 }).run())}>
                      <Glyph name="h3" />
                    </Tool>
                    <Tool label="Quote" hint={hints.quote} active={editor.isActive("blockquote")} onRun={pick(() => editor.chain().focus().toggleBlockquote().run())}>
                      <Glyph name="quote" />
                    </Tool>
                    <Tool label="Bulleted list" hint={hints.bullet} active={editor.isActive("bulletList")} onRun={pick(() => editor.chain().focus().toggleBulletList().run())}>
                      <Glyph name="bullets" />
                    </Tool>
                    <Tool label="Numbered list" hint={hints.ordered} active={editor.isActive("orderedList")} onRun={pick(() => editor.chain().focus().toggleOrderedList().run())}>
                      <Glyph name="numbers" />
                    </Tool>
                    <Tool label="Right to left (Arabic)" active={rtl} onRun={pick(toggleRtl)}>
                      <Glyph name="rtl" />
                    </Tool>
                  </Pop>
                )}
              </div>
              <div className="relative">
                <Tool label="More" active={panel === "more"} onRun={() => setPanel(panel === "more" ? null : "more")}>
                  <Glyph name="dots" />
                </Tool>
                {panel === "more" && (
                  <Pop label="More">
                    <Tool label="Footnote" hint={hints.note} onRun={pick(insertFootnote)}>
                      <Glyph name="footnote" />
                    </Tool>
                    <Tool label="Superscript" hint={hints.superscript} active={editor.isActive("superscript")} onRun={pick(() => editor.chain().focus().toggleSuperscript().run())}>
                      <Glyph name="superscript" />
                    </Tool>
                    <Tool label="Formula inside the text" onRun={pick(insertInlineMath)}>
                      <Glyph name="sigma" />
                    </Tool>
                  </Pop>
                )}
              </div>
            </>
          )}
        </div>
      </BubbleMenu>

      <BubbleMenu editor={editor} pluginKey="tableMenu" options={bubbleOptions} shouldShow={showTableMenu}>
        <div role="toolbar" aria-label="Table" className={barClass}>
          {canAddRow && (
            <Tool label="Add a row below" onRun={() => editor.chain().focus().addRowAfter().run()}>
              <Glyph name="rowAdd" />
            </Tool>
          )}
          <Tool label="Delete this row" onRun={() => editor.chain().focus().deleteRow().run()}>
            <Glyph name="rowRemove" />
          </Tool>
          {canAddCol && (
            <Tool label="Add a column on the right" onRun={() => editor.chain().focus().addColumnAfter().run()}>
              <Glyph name="colAdd" />
            </Tool>
          )}
          <Tool label="Delete this column" onRun={() => editor.chain().focus().deleteColumn().run()}>
            <Glyph name="colRemove" />
          </Tool>
          <Divider />
          <Tool label="Header row on or off" onRun={() => editor.chain().focus().toggleHeaderRow().run()}>
            <Glyph name="header" />
          </Tool>
          <Tool label="Delete table" onRun={() => editor.chain().focus().deleteTable().run()}>
            <Glyph name="trash" />
          </Tool>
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
            className="em-plus grid size-8 place-items-center rounded-[10px] border border-line bg-surface text-ink-soft hover:border-ink hover:text-ink aria-expanded:border-ink aria-expanded:text-ink"
          >
            <Glyph name="plus" />
          </button>
          {plusOpen && (
            <div
              role="toolbar"
              aria-label="Insert"
              className={cn("em-bar absolute left-full top-1/2 ml-2 -translate-y-1/2", barClass)}
            >
              {inserts.map((item, i) => (
                <span key={item.label} className="em-item" style={{ "--i": i } as CSSProperties}>
                  <Tool
                    label={item.label}
                    onRun={() => {
                      item.run();
                      setPlusOpen(false);
                    }}
                  >
                    <Glyph name={item.icon} />
                  </Tool>
                </span>
              ))}
            </div>
          )}
        </div>
      </FloatingMenu>
    </>
  );
}