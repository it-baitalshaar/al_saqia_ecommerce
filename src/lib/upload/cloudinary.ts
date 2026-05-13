/**
 * Cloudinary storage adapter (stub).
 * Implement when UPLOAD_PROVIDER=cloudinary is needed.
 * Requires: Cloudinary SDK + CLOUDINARY_* env vars.
 */

export async function uploadImage(_file: File): Promise<string> {
  throw new Error(
    "Cloudinary adapter not implemented. Install cloudinary SDK and implement this adapter.",
  );
}

export async function deleteImage(_url: string): Promise<void> {
  throw new Error("Cloudinary adapter not implemented.");
}
