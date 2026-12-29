import { randomBytes } from "node:crypto";
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { env } from "../config/env.js";
import { initializeDatabase } from "../config/schemaValidators.js";
import { destroyAllSessions, setOwnerPassword } from "../services/authService.js";

async function main(): Promise<void> {
  const provided = process.argv[2];
  const password = provided ?? randomBytes(15).toString("hex");

  await connectDatabase(env.mongoUri);
  await initializeDatabase();
  await setOwnerPassword(password);
  await destroyAllSessions();

  console.log("Owner admin created/updated.");
  console.log("Username: owner");
  if (provided) {
    console.log("Password: the value you provided");
  } else {
    console.log(`Password (shown once): ${password}`);
  }
  console.log("Only the salted hash is stored in MongoDB.");
}

main()
  .catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
