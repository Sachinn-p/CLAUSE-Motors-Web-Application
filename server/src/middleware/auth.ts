import type { NextFunction, Request, RequestHandler, Response } from "express";
import { isSessionValid } from "../services/authService.js";
import { AppError } from "../utils/AppError.js";
import { SESSION_COOKIE_NAME } from "../utils/constants.js";

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  req.isAuthenticated = token ? await isSessionValid(token) : false;
  next();
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const valid = token ? await isSessionValid(token) : false;
  if (!valid) {
    throw new AppError(401, "Session expired. Please sign in again.", "UNAUTHORIZED");
  }
  req.isAuthenticated = true;
  req.sessionToken = token;
  next();
}

export function verifyOrigin(allowedOrigins: Set<string>): RequestHandler {
  return (req, _res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    const requestOrigin = req.get("origin");
    if (requestOrigin && !allowedOrigins.has(requestOrigin)) {
      throw new AppError(403, "Origin not allowed.", "FORBIDDEN_ORIGIN");
    }
    next();
  };
}
