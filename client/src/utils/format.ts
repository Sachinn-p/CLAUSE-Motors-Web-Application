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

function setMetaTag(selector: string, attrs: Record<string, string>): void {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(selector.startsWith("link") ? "link" : "meta");
    document.head.appendChild(el);
  }
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }
}

export interface DocumentMetaOptions {
  image?: string;
  canonicalPath?: string;
}

export function useDocumentMeta(
  title: string,
  description: string = DEFAULT_DESCRIPTION,
  options: DocumentMetaOptions = {},
): void {
  const { image = "/logo.webp", canonicalPath } = options;

  useEffect(() => {
    const fullTitle = title
      ? `${title} | CLAUSE Electric Rickshaw`
      : "CLAUSE Electric Rickshaw";
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${canonicalPath ?? window.location.pathname}`;
    const absoluteImage = /^https?:\/\//i.test(image) ? image : `${origin}${image}`;

    document.title = fullTitle;
    setMetaTag('meta[name="description"]', { name: "description", content: description });
    setMetaTag('meta[property="og:title"]', { property: "og:title", content: fullTitle });
    setMetaTag('meta[property="og:description"]', {
      property: "og:description",
      content: description,
    });
    setMetaTag('meta[property="og:image"]', { property: "og:image", content: absoluteImage });
    setMetaTag('meta[property="og:url"]', { property: "og:url", content: canonicalUrl });
    setMetaTag('link[rel="canonical"]', { rel: "canonical", href: canonicalUrl });
  }, [title, description, image, canonicalPath]);
}
