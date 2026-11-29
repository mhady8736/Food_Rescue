// Donation photos on disk (server only).
// - Files live in uploads/donations/ at the project root, OUTSIDE public/, so they are only
//   reachable through GET /api/uploads/[file] (works the same with next dev and next start).
// - Each file gets a random name; the database stores only that name (Donation.imageFile).
// - The real type is read from the file's first bytes ("magic numbers"), never trusted from
//   the extension or the browser: a .txt renamed to .jpg is rejected.
import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { ApiError } from "@/lib/api";
import { MAX_PHOTO_BYTES, MAX_PHOTO_MB, type PhotoType, detectPhotoType } from "@/lib/photo-type";

/** Where photos are stored. Override with UPLOAD_DIR (e.g. a mounted disk). */
const PHOTO_DIR = path.join(process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads"), "donations");

/** Our file names: 32 random hex characters + a known extension. Nothing else is ever served. */
const NAME = /^[0-9a-f]{32}.(jpg|png|webp)$/;
export const isPhotoName = (name: string) => NAME.test(name);

const MIME: Record<PhotoType["ext"], PhotoType["mime"]> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/**
 * Read the "photo" file of a multipart form, check it, and save it under a new random name.
 * Throws a 400 ApiError (field "photo") with a translatable code if it's missing, too big or not an image.
 */
export async function savePhotoFrom(value: FormDataEntryValue | null): Promise<string> {
  if (!value || typeof value === "string" || value.size === 0) {
    throw new ApiError(400, "photoRequired", undefined, { photo: "photoRequired" });
  }
  if (value.size > MAX_PHOTO_BYTES) {
    throw new ApiError(413, "photoTooBig", { mb: MAX_PHOTO_MB }, { photo: "photoTooBig" });
  }
  const bytes = new Uint8Array(await value.arrayBuffer());
  const type = detectPhotoType(bytes);
  if (!type) throw new ApiError(400, "photoType", undefined, { photo: "photoType" });

  const name = `${randomBytes(16).toString("hex")}.${type.ext}`;
  await mkdir(PHOTO_DIR, { recursive: true });
  await writeFile(path.join(PHOTO_DIR, name), bytes, { flag: "wx" }); // wx: never overwrite
  return name;
}

/**
 * Before parsing a multipart body: refuse clearly oversized requests early,
 * so a huge upload isn't read into memory. (The exact 5 MB check happens on the file itself.)
 */
export function assertUploadSize(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_PHOTO_BYTES + 512 * 1024) {
    throw new ApiError(413, "photoTooBig", { mb: MAX_PHOTO_MB }, { photo: "photoTooBig" });
  }
}

/** Parse a multipart/form-data body, or a clear 400. */
export async function readForm(request: Request): Promise<FormData> {
  assertUploadSize(request);
  try {
    return await request.formData();
  } catch {
    throw new ApiError(400, "uploadInvalid");
  }
}

/** The file's bytes and type, or null if there is no such photo. */
export async function readPhoto(name: string): Promise<{ bytes: Buffer; mime: string } | null> {
  if (!isPhotoName(name)) return null;
  try {
    const bytes = await readFile(path.join(PHOTO_DIR, name));
    return { bytes, mime: MIME[name.split(".").pop() as PhotoType["ext"]] };
  } catch {
    return null;
  }
}

/** Delete a stored photo. Missing files are ignored; other problems are logged, never thrown. */
export async function deletePhoto(name: string | null | undefined) {
  if (!name || !isPhotoName(name)) return;
  try {
    await unlink(path.join(PHOTO_DIR, name));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error("Could not delete photo", name, error);
  }
}
