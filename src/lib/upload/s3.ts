/**
 * AWS S3 storage adapter (stub).
 * Implement when UPLOAD_PROVIDER=s3 is needed.
 * Requires: @aws-sdk/client-s3 + S3_* env vars.
 */

export async function uploadImage(_file: File): Promise<string> {
  throw new Error(
    "S3 adapter not implemented. Install @aws-sdk/client-s3 and implement this adapter.",
  );
}

export async function deleteImage(_url: string): Promise<void> {
  throw new Error("S3 adapter not implemented.");
}
