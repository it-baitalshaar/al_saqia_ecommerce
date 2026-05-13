/**
 * Vercel Blob storage adapter (stub).
 * Implement when UPLOAD_PROVIDER=vercel-blob is needed.
 * Requires: pnpm add @vercel/blob + BLOB_READ_WRITE_TOKEN env var.
 */

export async function uploadImage(_file: File): Promise<string> {
  throw new Error(
    "Vercel Blob adapter not implemented. Install @vercel/blob and implement this adapter.",
  );
}

export async function deleteImage(_url: string): Promise<void> {
  throw new Error("Vercel Blob adapter not implemented.");
}
