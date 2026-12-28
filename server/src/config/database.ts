import mongoose from "mongoose";
import { logger } from "../utils/logger.js";

mongoose.set("strictQuery", true);

export async function connectDatabase(mongoUri: string): Promise<void> {
  mongoose.connection.on("error", (err: unknown) => {
    logger.error("MongoDB connection error", err);
  });
  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB disconnected");
  });

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 20,
  });

  logger.info("MongoDB connected", {
    db: mongoose.connection.name,
  });
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info("MongoDB disconnected cleanly");
  }
}

export function isDatabaseReady(): boolean {
  return mongoose.connection.readyState === 1;
}
