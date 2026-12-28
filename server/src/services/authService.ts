import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { Types } from "mongoose";
import { Admin } from "../models/Admin.js";
import { Session } from "../models/Session.js";
import type { AppConfig } from "../types/models.js";
import { AppError } from "../utils/AppError.js";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  SESSION_TTL_MS,
} from "../utils/constants.js";
import { logger } from "../utils/logger.js";

const OWNER_USERNAME = "owner";

export interface HashedPassword {
  salt: string;
  hash: string;
}

function hashToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export function hashPasswordParts(password: string): HashedPassword {
  const salt = randomBytes(32).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

export async function setOwnerPassword(password: string): Promise<void> {
  if (
    typeof password !== "string" ||
    password.length < PASSWORD_MIN_LENGTH ||
    password.length > PASSWORD_MAX_LENGTH
  ) {
    throw new AppError(
      400,
      `Password must be ${PASSWORD_MIN_LENGTH}–${PASSWORD_MAX_LENGTH} characters.`,
      "INVALID_PASSWORD",
    );
  }
  const { salt, hash } = hashPasswordParts(password);
  await Admin.updateOne(
    { username: OWNER_USERNAME },
    {
      $set: {
        role: "owner",
        passwordHash: hash,
        passwordSalt: salt,
        passwordChangedAt: new Date(),
      },
      $setOnInsert: { username: OWNER_USERNAME },
    },
    { upsert: true },
  );
}

export async function hasOwnerPassword(): Promise<boolean> {
  return Boolean(await Admin.exists({ username: OWNER_USERNAME }));
}

export async function verifyOwnerPassword(password: string): Promise<Types.ObjectId | null> {
  if (typeof password !== "string" || password.length === 0 || password.length > PASSWORD_MAX_LENGTH) {
    return null;
  }
  const admin = await Admin.findOne({ username: OWNER_USERNAME })
    .select("+passwordHash +passwordSalt")
    .lean();
  if (!admin) return null;
  const derived = scryptSync(password, admin.passwordSalt, 64);
  const stored = Buffer.from(admin.passwordHash, "hex");
  if (derived.length !== stored.length) return null;
  return timingSafeEqual(derived, stored) ? admin._id : null;
}

export async function createSession(
  adminId: Types.ObjectId,
): Promise<{ token: string; expiresAt: Date }> {
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await Session.create({ _id: tokenHash, adminId, expiresAt });
  return { token: rawToken, expiresAt };
}

export async function isSessionValid(rawToken: string): Promise<boolean> {
  if (typeof rawToken !== "string" || !/^[0-9a-f]{64}$/.test(rawToken)) return false;
  const tokenHash = hashToken(rawToken);
  const session = await Session.findOne({
    _id: tokenHash,
    expiresAt: { $gt: new Date() },
  }).lean();
  return Boolean(session);
}

export async function destroySession(rawToken: string | undefined): Promise<void> {
  if (typeof rawToken !== "string" || !rawToken) return;
  await Session.deleteOne({ _id: hashToken(rawToken) });
}

export async function destroyAllSessions(): Promise<void> {
  await Session.deleteMany({});
}

export async function ensureOwnerAdmin(config: AppConfig): Promise<void> {
  const ownerExists = await hasOwnerPassword();
  if (ownerExists && !config.resetAdmin) return;

  const password = config.adminPassword || randomBytes(15).toString("hex");
  await setOwnerPassword(password);
  if (config.resetAdmin) {
    await destroyAllSessions();
  }
  if (!config.adminPassword) {
    console.log(`Save your owner password (shown once): ${password}`);
  } else {
    logger.info("Owner password configured from environment");
  }
}
