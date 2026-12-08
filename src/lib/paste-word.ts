// Cleans HTML pasted into the editor. Word sends list items as plain paragraphs with a fake bullet,
// footnotes as a link in the text plus a block of notes at the end, and web pages bring pictures the editor
// must not keep.

function isListItem(el: Element): boolean {
  return el.tagName === "P" && (/MsoListParagraph/i.test(el.className) || /mso-list:/i.test(el.getAttribute("style") ?? ""));
}

function levelOf(el: Element): number {
  const m = /mso-list:[^;"']*level(\d+)/i.exec(el.getAttribute("style") ?? "");
  return m ? Math.min(Math.max(Number(m[1]), 1), 6) : 1;
}

type Frame = { level: number; list: HTMLElement; last: HTMLElement | null };

function buildList(doc: Document, group: Element[]): DocumentFragment {
  const frag = doc.createDocumentFragment();
  const stack: Frame[] = [];
  for (const p of group) {
    const level = levelOf(p);
    const marker = p.querySelector('span[style*="mso-list"]');
    const markerText = (marker?.textContent ?? "").trim();
    marker?.remove();
    const ordered = /^(\d+|[a-z]|[ivxlcdm]+)[.)]$/i.test(markerText);

    while (stack.length > 0 && stack[stack.length - 1].level > level) stack.pop();
    let top: Frame | undefined = stack[stack.length - 1];
    if (!top || top.level < level) {
      const list = doc.createElement(ordered ? "ol" : "ul");
      if (top?.last) top.last.appendChild(list);
      else frag.appendChild(list);
      top = { level, list, last: null };
      stack.push(top);
    }
    const li = doc.createElement("li");
    li.innerHTML = p.innerHTML;
    top.list.appendChild(li);
    top.last = li;
  }
  return frag;
}

// ---- Footnotes ----
// In the text Word writes <a href="#_ftn1" name="_ftnref1">; the note itself is <div id="ftn1"> near the end
// (endnotes: _edn1 and edn1). Each link becomes a footnote marker that carries its note.

type NoteMark = { type: string; attrs?: { href: string } };
type NoteRun = { type: "text"; text: string; marks?: NoteMark[] };

const NOTE_ID = /^(ftn|edn)\d+$/;

// The text of a note as pieces with bold, italic, underline or a link. The back-link marker is skipped.
function noteRuns(node: Node, marks: NoteMark[], out: NoteRun[]): void {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = (node.textContent ?? "").replace(/[\s\u00a0]+/g, " ");
    if (text !== "") out.push(marks.length > 0 ? { type: "text", text, marks } : { type: "text", text });
    return;
  }
  if (!(node instanceof Element)) return;
  const tag = node.tagName;
  if (tag === "A" && /^_(ftn|edn)/.test(node.getAttribute("name") ?? "")) return;
  if (tag === "BR") {
    out.push({ type: "text", text: " " });
    return;
  }
  const style = node.getAttribute("style") ?? "";
  const next = [...marks];
  const add = (mark: NoteMark) => {
    if (!next.some((m) => m.type === mark.type && m.attrs?.href === mark.attrs?.href)) next.push(mark);
  };
  if (tag === "I" || tag === "EM" || /font-style:\s*italic/i.test(style)) add({ type: "italic" });
  if (tag === "B" || tag === "STRONG" || /font-weight:\s*(bold|[6-9]00)/i.test(style)) add({ type: "bold" });
  if (tag === "U" || /text-decoration:[^;]*underline/i.test(style)) add({ type: "underline" });
  if (tag === "A") {
    const href = node.getAttribute("href") ?? "";
    if (/^(https?:\/\/|mailto:)/i.test(href)) add({ type: "link", attrs: { href } });
  }
  node.childNodes.forEach((child) => noteRuns(child, next, out));
}

// Joins neighbours with the same marks, removes double spaces and the spaces at both ends.
function tidyRuns(runs: NoteRun[]): NoteRun[] {
  const merged: NoteRun[] = [];
  for (const run of runs) {
    const last = merged[merged.length - 1];
    if (last && JSON.stringify(last.marks ?? []) === JSON.stringify(run.marks ?? [])) last.text += run.text;
    else merged.push({ ...run });
  }
  let afterSpace = true;
  for (const run of merged) {
    let text = run.text.replace(/ {2,}/g, " ");
    if (afterSpace) text = text.replace(/^ /, "");
    run.text = text;
    if (text !== "") afterSpace = text.endsWith(" ");
  }
  const kept = merged.filter((run) => run.text !== "");
  const end = kept[kept.length - 1];
  if (end) end.text = end.text.replace(/ $/, "");
  return kept.filter((run) => run.text !== "");
}

function convertFootnotes(doc: Document): void {
  const notes = new Map<string, Element>();
  doc.querySelectorAll("div[id]").forEach((el) => {
    if (NOTE_ID.test(el.id)) notes.set(el.id, el);
  });
  if (notes.size === 0) return;

  // Only the links in the text (href "#_ftn1"); the back-link inside a note has href "#_ftnref1".
  for (const ref of Array.from(doc.querySelectorAll('a[href^="#_ftn"], a[href^="#_edn"]'))) {
    const href = ref.getAttribute("href") ?? "";
    if (!/^#_(ftn|edn)\d+$/.test(href)) continue;
    const box = notes.get(href.slice(2));
    if (!box) continue;

    const raw: NoteRun[] = [];
    const paragraphs = Array.from(box.querySelectorAll("p"));
    for (const p of paragraphs.length > 0 ? paragraphs : [box]) {
      if (raw.length > 0) raw.push({ type: "text", text: " " });
      noteRuns(p, [], raw);
    }
    const runs = tidyRuns(raw);
    const plain = runs.map((run) => run.text).join("");
    if (plain === "") {
      ref.remove();
      continue;
    }
    const sup = doc.createElement("sup");
    sup.setAttribute("data-footnote", "");
    sup.setAttribute("data-note", plain);
    sup.setAttribute("data-runs", JSON.stringify(runs));
    ref.replaceWith(sup);
  }

  // The notes are not part of the text any more: the whole list goes (with its separator line).
  for (const box of notes.values()) {
    const list = box.closest('div[style*="footnote-list"], div[style*="endnote-list"]');
    (list ?? box).remove();
  }
}

function cleanWord(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");

  convertFootnotes(doc);

  const done = new Set<Element>();
  for (const start of Array.from(doc.querySelectorAll("p")).filter(isListItem)) {
    if (done.has(start)) continue;
    const group: Element[] = [];
    for (let cur: Element | null = start; cur && isListItem(cur); cur = cur.nextElementSibling) {
      group.push(cur);
      done.add(cur);
    }
    start.parentNode?.insertBefore(buildList(doc, group), start);
    group.forEach((p) => p.remove());
  }

  // Empty paragraphs that Word uses as spacing.
  for (const p of Array.from(doc.querySelectorAll("p"))) {
    if (p.textContent?.replace(/[\s\u00a0]/g, "") === "" && !p.querySelector("img") && !p.closest("td, th")) p.remove();
  }
  return doc.body.innerHTML;
}

export function cleanPastedHtml(input: string): string {
  let html = input.replace(/<\/?o:p[^>]*>/gi, "");
  if (/Mso|mso-/.test(html)) html = cleanWord(html);
  return html
    .replace(/<img\b[^>]*>/gi, (tag) => (/\/storage\/v1\/object\/public\//.test(tag) ? tag : ""))
    .replace(/<(\/?)h1\b/gi, "<$1h2")
    .replace(/<(\/?)h[4-6]\b/gi, "<$1h3");
}