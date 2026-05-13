/**
 * Local file storage adapter.
 * Saves images to public/uploads/ with unique filenames.
 */

import { writeFile, unlink, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import crypto from "crypto";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function uploadImage(file: File): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(
      `Invalid file type: ${file.type}. Allowed: ${ALLOWED_TYPES.join(", ")}`,
    );
  }

  if (file.size > MAX_SIZE_BYTES) {
    throw new Error(`File too large. Maximum size: 5MB`);
  }

  if (!existsSync(UPLOAD_DIR)) {
    await mkdir(UPLOAD_DIR, { recursive: true });
  }

  const ext = file.name.split(".").pop() ?? "jpg";
  const uniqueName = `${crypto.randomUUID()}.${ext}`;
  const filePath = path.join(UPLOAD_DIR, uniqueName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filePath, buffer);

  return `/uploads/${uniqueName}`;
}

export async function deleteImage(url: string): Promise<void> {
  const filename = url.replace("/uploads/", "");
  const filePath = path.join(UPLOAD_DIR, filename);

  try {
    await unlink(filePath);
  } catch {
    // File may already be deleted — ignore
  }
}
