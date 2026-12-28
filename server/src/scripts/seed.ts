import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { env } from "../config/env.js";
import { seedDatabase } from "../services/seedService.js";
import { logger } from "../utils/logger.js";

async function run(): Promise<void> {
  await connectDatabase(env.mongoUri);
  await seedDatabase(env);
  await disconnectDatabase();
  logger.info("Seed script complete");
}

run().catch((err: unknown) => {
  logger.error("Seed script failed", err);
  process.exit(1);
});
