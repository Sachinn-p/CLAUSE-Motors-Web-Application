import { Router } from "express";
import { createAdminController } from "../controllers/adminController.js";
import { requireAuth } from "../middleware/auth.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import type { AppConfig } from "../types/models.js";
import {
  categorySchema,
  idParamSchema,
  siteSettingsSchema,
  vehicleSchema,
} from "../validators/schemas.js";

export function createAdminRoutes(config: AppConfig): Router {
  const router = Router();
  const controller = createAdminController(config);

  router.use((_req, res, next) => {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  router.use(requireAuth);

  router.get("/overview", controller.getOverview);
  router.put("/site", validateBody(siteSettingsSchema), controller.updateSite);
  router.post("/categories", validateBody(categorySchema), controller.createCategory);
  router.put(
    "/categories/:id",
    validateParams(idParamSchema),
    validateBody(categorySchema),
    controller.updateCategory,
  );
  router.delete("/categories/:id", validateParams(idParamSchema), controller.deleteCategory);
  router.post("/vehicles", validateBody(vehicleSchema), controller.createVehicle);
  router.put(
    "/vehicles/:id",
    validateParams(idParamSchema),
    validateBody(vehicleSchema),
    controller.updateVehicle,
  );
  router.delete("/vehicles/:id", validateParams(idParamSchema), controller.deleteVehicle);
  router.delete("/inquiries/:id", validateParams(idParamSchema), controller.deleteInquiry);

  return router;
}
