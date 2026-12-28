import { useEffect } from "react";
import type { Vehicle } from "../types/index.js";
import {
  ALLOWED_UPLOAD_TYPES,
  DEFAULT_DESCRIPTION,
  MAX_UPLOAD_FILE_BYTES,
} from "./constants.js";

export function formatPrice(vehicle: Pick<Vehicle, "min" | "max"> | null | undefined): string {
  if (!vehicle || !Number.isFinite(vehicle.min)) return "Price on request";
  const min = `₹${vehicle.min.toLocaleString("en-IN")}`;
  if (!Number.isFinite(vehicle.max) || vehicle.min === vehicle.max) return min;
  return `${min} – ₹${vehicle.max.toLocaleString("en-IN")}`;
}

export function formatPhone(digits = ""): string {
  if (/^91\d{10}$/.test(digits)) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return digits ? `+${digits}` : "";
}

export function imageSrc(value = ""): string {
  if (!value) return "";
  return value.startsWith("data:") ? value : `/images/${value}`;
}

export async function resizeImageToJpegDataUrl(file: File): Promise<string> {
  if (file.size > MAX_UPLOAD_FILE_BYTES || !ALLOWED_UPLOAD_TYPES.includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP image under 12 MB.");
  }
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Unable to process image in this browser.");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.88);
  } finally {
    bitmap.close();
  }
}

export function useDocumentMeta(
  title: string,
  description: string = DEFAULT_DESCRIPTION,
): void {
  useEffect(() => {
    document.title = title ? `${title} | CLAUSE Electric Rickshaw` : "CLAUSE Electric Rickshaw";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", description);
  }, [title, description]);
}
