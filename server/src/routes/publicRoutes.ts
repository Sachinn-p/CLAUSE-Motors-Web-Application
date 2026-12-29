import express, { Router } from "express";
import { createPublicController } from "../controllers/publicController.js";
import { inquiryLimiter } from "../middleware/rateLimiter.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import type { AppConfig } from "../types/models.js";
import { idParamSchema, inquirySchema } from "../validators/schemas.js";

export function createPublicRoutes(config: AppConfig): Router {
  const router = Router();
  const controller = createPublicController(config);

  router.get("/health", controller.health);
  router.get("/site", controller.getSite);
  router.get("/catalog", controller.getCatalog);
  router.get("/categories", controller.getCategories);
  router.get("/vehicles", controller.getVehicles);
  router.get("/vehicles/:id", validateParams(idParamSchema), controller.getVehicle);
  router.post(
    "/inquiries",
    inquiryLimiter,
    express.json({ limit: "8kb" }),
    validateBody(inquirySchema),
    controller.createInquiry,
  );

  return router;
}
