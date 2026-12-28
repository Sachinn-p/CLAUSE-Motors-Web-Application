import { Router } from "express";
import { createAuthController } from "../controllers/authController.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { loginLimiter } from "../middleware/rateLimiter.js";
import { validateBody } from "../middleware/validate.js";
import type { AppConfig } from "../types/models.js";
import { changePasswordSchema, loginSchema } from "../validators/schemas.js";

export function createAuthRoutes(config: AppConfig): Router {
  const router = Router();
  const controller = createAuthController(config);

  router.get("/me", optionalAuth, controller.me);
  router.post("/login", loginLimiter, validateBody(loginSchema), controller.login);
  router.post("/logout", controller.logout);
  router.put(
    "/password",
    requireAuth,
    validateBody(changePasswordSchema),
    controller.changePassword,
  );

  return router;
}
