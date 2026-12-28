import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";

interface MongoErrorLike {
  code?: number;
  type?: string;
}

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`, "NOT_FOUND"));
};

export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: details[0]?.message || "Check your inputs and try again.",
        details,
      },
    });
    return;
  }

  const errLike = err as MongoErrorLike | null;

  if (errLike?.code === 11000) {
    res.status(409).json({
      success: false,
      error: {
        code: "DUPLICATE_ENTRY",
        message: "That name or model code is already in use.",
      },
    });
    return;
  }

  if (errLike?.type === "entity.too.large") {
    res.status(413).json({
      success: false,
      error: {
        code: "PAYLOAD_TOO_LARGE",
        message: "Upload too large. Reduce image sizes or count.",
      },
    });
    return;
  }

  if (errLike?.type === "entity.parse.failed") {
    res.status(400).json({
      success: false,
      error: {
        code: "INVALID_JSON",
        message: "Invalid JSON request body.",
      },
    });
    return;
  }

  logger.error("Unhandled request error", err, {
    method: req.method,
    path: req.originalUrl,
  });

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Unable to process request right now.",
    },
  });
};
