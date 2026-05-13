/**
 * Image upload adapter router.
 * Reads UPLOAD_PROVIDER env var and delegates to the appropriate adapter.
 * Default: "local" (saves to public/uploads/).
 */

type TUploadAdapter = {
  uploadImage: (file: File) => Promise<string>;
  deleteImage: (url: string) => Promise<void>;
};

async function getAdapter(): Promise<TUploadAdapter> {
  const provider = process.env.UPLOAD_PROVIDER ?? "local";

  switch (provider) {
    case "local":
      return import("./local");
    case "vercel-blob":
      return import("./vercel-blob");
    case "cloudinary":
      return import("./cloudinary");
    case "s3":
      return import("./s3");
    default:
      throw new Error(`Unknown upload provider: ${provider}`);
  }
}

export async function uploadImage(file: File): Promise<string> {
  const adapter = await getAdapter();
  return adapter.uploadImage(file);
}

export async function deleteImage(url: string): Promise<void> {
  const adapter = await getAdapter();
  return adapter.deleteImage(url);
}
