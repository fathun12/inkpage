// The old way: the action redirects and the page shows the message.
export type FormAction = (formData: FormData) => void | Promise<void>;

// Phase B: the action returns what happened and does not redirect. The panel shows it as a toast.
export type ActionResult = { ok: true; message: string } | { ok: false; message: string };
export type ResultAction = (formData: FormData) => Promise<ActionResult>;