import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { AppError } from "./AppError.js";
import { IMAGE_MAX_BYTES, IMAGE_MIN_BYTES } from "./constants.js";

const SAFE_IMAGE_NAME_RE = /^[a-zA-Z0-9_-]+\.(jpeg|jpg|webp|png)$/;
const JPEG_DATA_URL_PREFIX = "data:image/jpeg;base64,";

export function ensureImagesDir(imagesDir: string): void {
  fs.mkdirSync(imagesDir, { recursive: true, mode: 0o700 });
}

export function isValidImageFilename(filename: unknown): filename is string {
  return typeof filename === "string" && SAFE_IMAGE_NAME_RE.test(filename);
}

export function resolveSafeImagePath(filename: string, imagesDir: string): string | null {
  if (!isValidImageFilename(filename)) {
    return null;
  }
  const baseDir = path.resolve(imagesDir);
  const target = path.resolve(baseDir, filename);
  if (!target.startsWith(baseDir + path.sep)) {
    return null;
  }
  return target;
}

export function getImageContentType(filename: string): string {
  if (filename.endsWith(".webp")) return "image/webp";
  if (filename.endsWith(".png")) return "image/png";
  return "image/jpeg";
}

export function saveUploadedJpeg(dataUrl: string, imagesDir: string): string {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith(JPEG_DATA_URL_PREFIX)) {
    throw new AppError(
      400,
      "Invalid photo format. Upload a JPEG, PNG or WebP image.",
      "INVALID_IMAGE",
    );
  }

  const base64Payload = dataUrl.slice(JPEG_DATA_URL_PREFIX.length);
  const bytes = Buffer.from(base64Payload, "base64");

  const validSize = bytes.length > IMAGE_MIN_BYTES && bytes.length < IMAGE_MAX_BYTES;
  const validHeader = bytes.length >= 4 && bytes.readUIntBE(0, 3) === 0xffd8ff;
  const validFooter = bytes.length >= 4 && bytes.readUInt16BE(bytes.length - 2) === 0xffd9;

  if (!validSize || !validHeader || !validFooter) {
    throw new AppError(
      400,
      "Invalid or oversized JPEG image (max 3 MB).",
      "INVALID_IMAGE",
    );
  }

  ensureImagesDir(imagesDir);
  const filename = `${randomBytes(32).toString("hex")}.jpeg`;
  const targetPath = path.join(imagesDir, filename);
  fs.writeFileSync(targetPath, bytes, { flag: "wx", mode: 0o600 });
  return filename;
}
