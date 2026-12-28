import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AppConfig } from "../types/models.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// server/src/config -> workspace root
export const ROOT_DIR = path.resolve(__dirname, "../../..");

function loadOptionalEnv(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  if (typeof process.loadEnvFile === "function") {
    process.loadEnvFile(filePath);
  }
}

loadOptionalEnv(path.join(ROOT_DIR, ".env"));
loadOptionalEnv(path.join(ROOT_DIR, ".env.local"));

export function createConfig(overrides: Record<string, string | undefined> = {}): AppConfig {
  const source: Record<string, string | undefined> = { ...process.env, ...overrides };
  const nodeEnv = source.NODE_ENV || "development";
  const isProd = nodeEnv === "production";
  const port = Number(source.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }
  const host = source.HOST || "127.0.0.1";
  const live = source.LIVE === "yes";
  const rawSiteUrl = source.SITE_URL || `http://localhost:${port}`;
  const origin = new URL(rawSiteUrl).origin;
  const isHttps = origin.startsWith("https://");

  if (live && !isHttps) {
    throw new Error("Set SITE_URL to your approved https:// domain when LIVE=yes");
  }

  const rawCors = source.CORS_ORIGIN || "";
  const extraOrigins = rawCors
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => new URL(s).origin);

  const allowedOrigins = new Set<string>([origin, ...extraOrigins]);
  if (!isProd && !live) {
    allowedOrigins.add(`http://127.0.0.1:${port}`);
    allowedOrigins.add(`http://localhost:${port}`);
    allowedOrigins.add("http://localhost:3000");
    allowedOrigins.add("http://127.0.0.1:3000");
  }

  const dataDir = path.resolve(ROOT_DIR, source.DATA_DIR || "data");
  const imagesDir = path.join(dataDir, "images");
  const seedDir = path.resolve(ROOT_DIR, source.SEED_DIR || "seed");
  const clientDistDir = path.resolve(ROOT_DIR, "client/dist");

  let mongoUri = source.MONGODB_URI;
  if (!mongoUri) {
    if (source.DB_PASSWORD) {
      mongoUri = `mongodb://clause:${encodeURIComponent(source.DB_PASSWORD)}@127.0.0.1:${source.MONGO_PORT || 27017}/clause?authSource=admin`;
    } else {
      mongoUri = "mongodb://127.0.0.1:27017/clause";
    }
  }

  return {
    nodeEnv,
    isProd,
    port,
    host,
    live,
    origin,
    isHttps,
    allowedOrigins,
    mongoUri,
    dataDir,
    imagesDir,
    seedDir,
    clientDistDir,
    adminPassword: source.ADMIN_PASSWORD || "",
    resetAdmin: source.RESET_ADMIN === "yes",
    trustProxy: source.TRUST_PROXY === "yes" || source.TRUST_PROXY === "1" ? 1 : false,
  };
}

export const env: AppConfig = createConfig();
