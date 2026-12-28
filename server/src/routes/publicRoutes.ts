import { Router } from "express";
import { createPublicController } from "../controllers/publicController.js";
import { validateParams } from "../middleware/validate.js";
import type { AppConfig } from "../types/models.js";
import { idParamSchema } from "../validators/schemas.js";

export function createPublicRoutes(config: AppConfig): Router {
  const router = Router();
  const controller = createPublicController(config);

  router.get("/health", controller.health);
  router.get("/site", controller.getSite);
  router.get("/catalog", controller.getCatalog);
  router.get("/categories", controller.getCategories);
  router.get("/vehicles", controller.getVehicles);
  router.get("/vehicles/:id", validateParams(idParamSchema), controller.getVehicle);

  return router;
}
