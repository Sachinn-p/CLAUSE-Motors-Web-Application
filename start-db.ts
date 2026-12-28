import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(path.dirname(fileURLToPath(import.meta.url)));

if (!fs.existsSync(".env.local")) {
  const secret = (): string => randomBytes(24).toString("hex");
  fs.writeFileSync(
    ".env.local",
    `DB_PASSWORD=${secret()}\nROOT_PASSWORD=${secret()}\n`,
    { flag: "wx", mode: 0o600 },
  );
}

process.loadEnvFile(".env.local");

const stop = process.argv.includes("--stop");
const mongoPort = process.env.MONGO_PORT || "27017";
const result = spawnSync(
  "kiri",
  ["compose", "--env-file", ".env.local", ...(stop ? ["stop"] : ["up", "-d", "--wait"])],
  { stdio: "inherit" },
);

if (result.error || result.status !== 0) {
  console.error(
    "Failed to run Kiri Compose. Ensure Kiri is installed and running (`kiri start` or `kiri doctor`).",
  );
  process.exit(1);
}

if (!stop) {
  const dbPassword = process.env.DB_PASSWORD || "";
  Object.assign(process.env, {
    HOST: "127.0.0.1",
    PORT: process.env.PORT || "4000",
    SITE_URL: process.env.SITE_URL || "http://localhost:4000",
    LIVE: process.env.LIVE || "no",
    DATA_DIR: process.env.DATA_DIR || "data",
    MONGODB_URI:
      process.env.MONGODB_URI ||
      `mongodb://clause:${encodeURIComponent(dbPassword)}@127.0.0.1:${mongoPort}/clause?authSource=admin`,
  });

  const builtEntry = "./server/dist/index.js";
  if (fs.existsSync(builtEntry)) {
    await import(builtEntry);
  } else {
    console.error("Server build not found. Run `npm run build` first.");
    process.exit(1);
  }
}
