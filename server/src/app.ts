import fs from "node:fs";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { createPublicController } from "./controllers/publicController.js";
import { verifyOrigin } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { apiLimiter } from "./middleware/rateLimiter.js";
import { createAdminRoutes } from "./routes/adminRoutes.js";
import { createAuthRoutes } from "./routes/authRoutes.js";
import { createPublicRoutes } from "./routes/publicRoutes.js";
import { isImageVisible } from "./services/catalogService.js";
import type { AppConfig } from "./types/models.js";
import { getImageContentType, resolveSafeImagePath } from "./utils/imageStorage.js";

export function createApp(config: AppConfig): Express {
  const app = express();
  app.disable("x-powered-by");

  if (config.trustProxy) {
    app.set("trust proxy", config.trustProxy);
  }

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:"],
          connectSrc: ["'self'"],
          frameSrc: ["https://www.google.com"],
          objectSrc: ["'none'"],
          baseUri: ["'none'"],
          frameAncestors: ["'none'"],
          formAction: ["'self'"],
          upgradeInsecureRequests: config.isHttps ? [] : null,
        },
      },
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: "same-origin" },
    }),
  );

  app.use(compression());
  app.use(
    cors({
      origin(requestOrigin, callback) {
        if (!requestOrigin || config.allowedOrigins.has(requestOrigin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    }),
  );

  app.use((req, res, next) => {
    if (req.path.startsWith("/admin") || req.path.startsWith("/api/admin")) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
    }
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  app.use(cookieParser());
  app.use("/api", verifyOrigin(config.allowedOrigins), apiLimiter);

  app.use("/api/admin", express.json({ limit: "22mb" }), createAdminRoutes(config));
  app.use("/api/auth", express.json({ limit: "16kb" }), createAuthRoutes(config));
  app.use("/api", createPublicRoutes(config));
  app.use("/api", notFoundHandler);

  app.get("/images/:filename", async (req, res) => {
    const rawFilename = req.params.filename;
    const filename = Array.isArray(rawFilename) ? rawFilename[0] : rawFilename;
    const safePath = resolveSafeImagePath(filename, config.imagesDir);
    if (!safePath) {
      res.status(404).type("text/plain").send("Not found");
      return;
    }
    const visible = await isImageVisible(filename);
    if (!visible || !fs.existsSync(safePath)) {
      res.status(404).type("text/plain").send("Not found");
      return;
    }
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.type(getImageContentType(filename));
    fs.createReadStream(safePath).pipe(res);
  });

  const publicController = createPublicController(config);
  app.get("/robots.txt", publicController.robots);
  app.get("/sitemap.xml", publicController.sitemap);

  app.use(notFoundHandler);

  app.use(errorHandler);
  return app;
}
