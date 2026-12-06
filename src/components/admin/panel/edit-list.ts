// The list of open item panels. The address holds it: ?edit=<id>,<id>,<id>. Server pages read it with
// parseEditIds and draw one panel for each. Client parts (pills, close buttons, the sync) change it with the
// helpers below. No hooks here, so server and client code can both import this file.

export const EDIT_MAX = 12;
// The panel of a new item. It is not in the list: it is the ?new= part of the address.
export const NEW_ID = "new";

type Params = { toString(): string };

export function parseEditIds(raw: string | null | undefined): string[] {
  const out: string[] = [];
  for (const part of (raw ?? "").split(",")) {
    const id = part.trim();
    if (id && !out.includes(id)) out.push(id);
  }
  return out.slice(0, EDIT_MAX);
}

// Where the open panels of one screen are remembered (the address without ?edit=, ?new= and ?status=).
export function editScreen(pathname: string, tab: string | null): string {
  return `edit:${pathname}|${tab ?? ""}`;
}

export function hrefWith(pathname: string, params: Params, change: (next: URLSearchParams) => void): string {
  const next = new URLSearchParams(params.toString());
  change(next);
  const query = next.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function addEditId(next: URLSearchParams, id: string): void {
  const ids = parseEditIds(next.get("edit"));
  if (!ids.includes(id)) ids.push(id);
  next.set("edit", ids.slice(-EDIT_MAX).join(","));
}

export function removeEditId(next: URLSearchParams, id: string): void {
  const ids = parseEditIds(next.get("edit")).filter((x) => x !== id);
  if (ids.length > 0) next.set("edit", ids.join(","));
  else next.delete("edit");
}

// After a good Save the action can say where to go (the list, or the new item). The panels that are open stay
// open: the target is merged into the address you are on. Another screen is followed as it is.
export function mergeTarget(to: string, pathname: string, params: Params): string {
  const target = new URL(to, "http://admin.local");
  if (target.pathname !== pathname) return to;
  return hrefWith(pathname, params, (next) => {
    next.delete("new");
    for (const id of parseEditIds(target.searchParams.get("edit"))) addEditId(next, id);
  });
}