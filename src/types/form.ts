// The old way: the action redirects and the page shows the message.
export type FormAction = (formData: FormData) => void | Promise<void>;

// Phase B: the action returns what happened and does not redirect. The panel shows it as a toast.
// href (optional): where the panel goes after a good result, for example Add product opens the new product.
export type ActionResult = { ok: true; message: string; href?: string } | { ok: false; message: string };
export type ResultAction = (formData: FormData) => Promise<ActionResult>;

// The quick actions of a list of pills (Projects, Writing): delete, hide, move. All of them return their result.
export type BarActions = { remove: ResultAction; setFlag: ResultAction; reorder: ResultAction };