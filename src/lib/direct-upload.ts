import { createClient } from "@supabase/supabase-js";
import { mediaConfig } from "@/config/media";

// PUT to a signed R2 link. fetch cannot tell how much was sent, XMLHttpRequest can.
function putToR2(url: string, file: File, onProgress?: (percent: number) => void): Promise<string | null> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.setRequestHeader("Cache-Control", mediaConfig.cacheHeader);
    if (onProgress) {
      xhr.upload.onprogress = (event) => {
        // 99 at most: the bar only fills completely when the storage has answered.
        if (event.lengthComputable && event.total > 0) {
          onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
        }
      };
    }
    xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300 ? null : `storage answered ${xhr.status}`);
    xhr.onerror = () => resolve("could not reach the storage. Check your connection.");
    xhr.onabort = () => resolve("the upload was stopped.");
    xhr.send(file);
  });
}

// Uploads a file straight from the browser to storage with a one-time token made by the server.
// A token that starts with "r2:" is a signed link to Cloudflare R2. Any other token is a Supabase upload token.
// It is not tied to the login session, so it never touches the cookies. Returns an error text or null.
// onProgress (optional) gets 0 to 99 while the file is sent. Only the R2 way can tell; the Supabase way cannot.
export async function uploadToSignedPath(
  bucket: string,
  path: string,
  token: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<string | null> {
  if (token.startsWith("r2:")) return putToR2(token.slice(3), file, onProgress);

  const client = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
  );
  const { error } = await client.storage
    .from(bucket)
    .uploadToSignedUrl(path, token, file, {
      contentType: file.type,
      // Only the public media bucket. Files in it get a new random name every time, so a year is safe.
      ...(bucket === mediaConfig.bucket ? { cacheControl: String(mediaConfig.cacheSeconds) } : {}),
    });
  return error ? error.message : null;
}