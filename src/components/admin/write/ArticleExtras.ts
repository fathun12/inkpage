import { Extension, InputRule, Node, mergeAttributes } from "@tiptap/core";

// Right-to-left paragraphs and headings (Arabic). Saved as dir="rtl" on the block.
export const ArticleDirection = Extension.create({
  name: "articleDirection",
  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading"],
        attributes: {
          dir: {
            default: null,
            parseHTML: (element: HTMLElement) => (element.getAttribute("dir") === "rtl" ? "rtl" : null),
            renderHTML: (attributes: Record<string, unknown>) => (attributes.dir === "rtl" ? { dir: "rtl" } : {}),
          },
        },
      },
    ];
  },
});

// A footnote marker: a small atom in the text that carries the note.
// "note" = the plain text of the note. "runs" = the same note with formatting (bold, italic, underline, link),
// a list of text pieces. Notes made before "runs" existed have only "note".
// The number comes from a CSS counter in the editor and from the reader's own count.
// Ctrl+Alt+F (Cmd+Option+F) or typing [^] makes a new one and opens its box.
export const ArticleFootnote = Node.create({
  name: "footnote",
  group: "inline",
  inline: true,
  atom: true,
  selectable: true,
  priority: 101, // checked before the Superscript mark, which also reads <sup>
  addAttributes() {
    return {
      note: {
        default: "",
        parseHTML: (element: HTMLElement) => element.getAttribute("data-note") ?? "",
        renderHTML: (attributes: Record<string, unknown>) => ({ "data-note": String(attributes.note ?? "") }),
      },
      runs: {
        default: null,
        parseHTML: (element: HTMLElement) => {
          const raw = element.getAttribute("data-runs");
          if (!raw) return null;
          try {
            const value: unknown = JSON.parse(raw);
            return Array.isArray(value) ? value : null;
          } catch {
            return null;
          }
        },
        renderHTML: (attributes: Record<string, unknown>) =>
          Array.isArray(attributes.runs) ? { "data-runs": JSON.stringify(attributes.runs) } : {},
      },
    };
  },
  parseHTML() {
    return [{ tag: "sup[data-footnote]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["sup", mergeAttributes({ "data-footnote": "" }, HTMLAttributes)];
  },
  addKeyboardShortcuts() {
    return {
      // The marker goes after the selected text (the text is not replaced) and is selected, so its box opens.
      "Mod-Alt-f": () => {
        const to = this.editor.state.selection.to;
        return this.editor
          .chain()
          .focus()
          .insertContentAt(to, { type: "footnote", attrs: { note: "" } })
          .setNodeSelection(to)
          .run();
      },
    };
  },
  addInputRules() {
    return [
      new InputRule({
        find: /\[\^\]$/,
        handler: ({ range, chain }) => {
          chain()
            .deleteRange(range)
            .insertContentAt(range.from, { type: "footnote", attrs: { note: "" } })
            .setNodeSelection(range.from)
            .run();
        },
      }),
    ];
  },
});