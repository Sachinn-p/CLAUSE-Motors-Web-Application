type LogLevel = "info" | "warn" | "error";

function write(level: LogLevel, message: string, meta: Record<string, unknown> = {}): void {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta,
  };
  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (message: string, meta?: Record<string, unknown>): void => write("info", message, meta),
  warn: (message: string, meta?: Record<string, unknown>): void => write("warn", message, meta),
  error: (message: string, error?: unknown, meta: Record<string, unknown> = {}): void => {
    const details: Record<string, unknown> =
      error instanceof Error
        ? {
            error: error.message,
            ...(process.env.NODE_ENV !== "production" ? { stack: error.stack } : {}),
          }
        : error !== undefined
          ? { error: String(error) }
          : {};
    write("error", message, { ...meta, ...details });
  },
};
