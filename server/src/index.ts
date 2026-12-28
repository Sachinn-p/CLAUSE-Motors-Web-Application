import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { initializeDatabase } from "./config/schemaValidators.js";
import { ensureOwnerAdmin } from "./services/authService.js";
import { ensureImagesDir } from "./utils/imageStorage.js";
import { logger } from "./utils/logger.js";

async function start(): Promise<void> {
  ensureImagesDir(env.imagesDir);
  await connectDatabase(env.mongoUri);
  await initializeDatabase();
  await ensureOwnerAdmin(env);

  const app = createApp(env);
  const server = app.listen(env.port, env.host, () => {
    logger.info("CLAUSE server listening", {
      url: env.origin,
      admin: `${env.origin}/admin`,
      mode: env.live ? "LIVE" : "PREVIEW",
      env: env.nodeEnv,
    });
  });

  let shuttingDown = false;
  function shutdown(signal: string): void {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info("Graceful shutdown started", { signal });
    server.close(() => {
      void disconnectDatabase().then(() => {
        process.exit(0);
      });
    });
    setTimeout(() => {
      logger.warn("Forcing shutdown after timeout");
      process.exit(1);
    }, 10000).unref();
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((err: unknown) => {
  logger.error("Failed to start server", err);
  process.exit(1);
});
