import type { CookieOptions, RequestHandler } from "express";
import {
  createSession,
  destroyAllSessions,
  destroySession,
  setOwnerPassword,
  verifyOwnerPassword,
} from "../services/authService.js";
import type { AppConfig } from "../types/models.js";
import { AppError } from "../utils/AppError.js";
import { SESSION_COOKIE_NAME, SESSION_TTL_MS } from "../utils/constants.js";
import type { ChangePasswordInput, LoginInput } from "../validators/schemas.js";

function cookieOptions(config: AppConfig, maxAge: number): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "strict",
    secure: config.isHttps,
    path: "/",
    maxAge,
  };
}

export interface AuthController {
  me: RequestHandler;
  login: RequestHandler;
  logout: RequestHandler;
  changePassword: RequestHandler;
}

export function createAuthController(config: AppConfig): AuthController {
  return {
    me(req, res) {
      res.json({
        success: true,
        data: { authenticated: Boolean(req.isAuthenticated), live: config.live },
      });
    },

    async login(req, res) {
      const { password } = req.validatedBody as LoginInput;
      const adminId = await verifyOwnerPassword(password);
      if (!adminId) {
        throw new AppError(401, "Incorrect password.", "INVALID_CREDENTIALS");
      }
      const session = await createSession(adminId);
      res.cookie(SESSION_COOKIE_NAME, session.token, cookieOptions(config, SESSION_TTL_MS));
      res.json({ success: true, data: { authenticated: true } });
    },

    async logout(req, res) {
      const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
      await destroySession(token);
      res.clearCookie(SESSION_COOKIE_NAME, cookieOptions(config, 0));
      res.json({ success: true, data: { authenticated: false } });
    },

    async changePassword(req, res) {
      const { current, next } = req.validatedBody as ChangePasswordInput;
      const adminId = await verifyOwnerPassword(current);
      if (!adminId) {
        throw new AppError(400, "Current password is incorrect.", "INVALID_CREDENTIALS");
      }
      await setOwnerPassword(next);
      await destroyAllSessions();
      res.clearCookie(SESSION_COOKIE_NAME, cookieOptions(config, 0));
      res.json({
        success: true,
        data: { message: "Password updated. Sign in again with your new password." },
      });
    },
  };
}
