// A short fingerprint of some data: a hash of its JSON. Panels use it as resetKey. While the saved data stays the
// same, what you typed stays. After a good save the data changes, and the inputs are made again from it.
export function fingerprint(value: unknown): string {
  const text = JSON.stringify(value);
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  return (hash >>> 0).toString(36);
}