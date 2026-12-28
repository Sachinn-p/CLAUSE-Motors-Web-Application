import mongoose from "mongoose";
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { env } from "../config/env.js";
import { ensureCollectionValidators } from "../config/schemaValidators.js";
import { Admin } from "../models/Admin.js";
import { Category } from "../models/Category.js";
import { Session } from "../models/Session.js";
import { SiteSetting } from "../models/SiteSetting.js";
import { Vehicle } from "../models/Vehicle.js";
import type { SiteSettings } from "../types/models.js";
import { SITE_DEFAULTS } from "../utils/constants.js";
import { logger } from "../utils/logger.js";
import { toSlug } from "../utils/slug.js";

interface LegacyCategoryDoc {
  _id: number | mongoose.Types.ObjectId;
  name: string;
  slug?: string;
}

interface LegacyVehicleDoc {
  _id: number | mongoose.Types.ObjectId;
  category?: number;
  categoryId?: mongoose.Types.ObjectId;
  code: string;
  slug?: string;
  min?: number;
  max?: number;
  price?: { min: number; max: number };
  images: string[];
  description?: string;
  specs?: Record<string, string>;
  approved?: boolean;
  publishedAt?: Date | null;
}

interface LegacySettingDoc {
  _id: string;
  v: string;
}

async function migrate(): Promise<void> {
  await connectDatabase(env.mongoUri);
  const db = mongoose.connection.db;
  if (!db) throw new Error("Database handle unavailable");

  const collections = new Set((await db.listCollections().toArray()).map((c) => c.name));
  const now = new Date();

  // 1. Migrate legacy `settings` -> `site_settings` and `admins`
  if (collections.has("settings")) {
    const legacySettings = await db.collection<LegacySettingDoc>("settings").find().toArray();
    const siteDoc = legacySettings.find((s) => s._id === "site");
    const ownerDoc = legacySettings.find((s) => s._id === "owner");

    if (siteDoc?.v) {
      const parsed = { ...SITE_DEFAULTS, ...(JSON.parse(siteDoc.v) as Partial<SiteSettings>) };
      await db.collection("site_settings").updateOne(
        { _id: "default" } as Record<string, unknown>,
        {
          $set: {
            phone: parsed.phone,
            whatsapp: parsed.whatsapp,
            email: parsed.email || "",
            hours: parsed.hours || "",
            address: parsed.address || "",
            mapUrl: parsed.map || "",
            about: parsed.about || "",
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now },
        },
        { upsert: true },
      );
      logger.info("Migrated site settings to `site_settings`");
    }

    if (ownerDoc?.v) {
      const { salt, hash } = JSON.parse(ownerDoc.v) as { salt: string; hash: string };
      await db.collection("admins").updateOne(
        { username: "owner" },
        {
          $setOnInsert: {
            _id: new mongoose.Types.ObjectId(),
            username: "owner",
            role: "owner",
            passwordHash: hash,
            passwordSalt: salt,
            passwordChangedAt: now,
            createdAt: now,
            updatedAt: now,
          },
        },
        { upsert: true },
      );
      logger.info("Migrated owner credentials to `admins`");
    }
  }

  // 2. Migrate legacy numeric `categories` -> ObjectId + slug + timestamps
  const categoryIdMap = new Map<number, mongoose.Types.ObjectId>();
  if (collections.has("categories")) {
    const rawCats = await db.collection<LegacyCategoryDoc>("categories").find().toArray();
    const hasLegacyCats = rawCats.some((c) => typeof c._id === "number");

    if (hasLegacyCats) {
      const transformed = rawCats.map((c) => {
        const oid = new mongoose.Types.ObjectId();
        if (typeof c._id === "number") {
          categoryIdMap.set(c._id, oid);
        }
        return {
          _id: oid,
          name: c.name.trim(),
          slug: toSlug(c.name),
          createdAt: now,
          updatedAt: now,
        };
      });

      // Migrate vehicles alongside categories while numeric mapping exists
      let transformedVehicles: Array<Record<string, unknown>> = [];
      if (collections.has("vehicles")) {
        const rawVehicles = await db.collection<LegacyVehicleDoc>("vehicles").find().toArray();
        transformedVehicles = rawVehicles.map((v) => {
          const fallbackCategoryId = transformed[0]?._id ?? new mongoose.Types.ObjectId();
          const categoryId =
            (typeof v.category === "number" ? categoryIdMap.get(v.category) : undefined) ??
            v.categoryId ??
            fallbackCategoryId;
          const approved = Boolean(v.approved);
          return {
            _id: new mongoose.Types.ObjectId(),
            categoryId,
            code: v.code.trim(),
            slug: toSlug(v.code),
            price: v.price ?? { min: v.min ?? 1, max: v.max ?? v.min ?? 1 },
            images: Array.isArray(v.images) ? v.images : [],
            description: v.description || "",
            specs: v.specs && typeof v.specs === "object" ? v.specs : {},
            approved,
            publishedAt: approved ? (v.publishedAt ?? now) : null,
            createdAt: now,
            updatedAt: now,
          };
        });
      }

      // Drop legacy collections and insert clean ObjectId documents
      await db.collection("categories").drop();
      if (collections.has("vehicles")) {
        await db.collection("vehicles").drop();
      }
      if (transformed.length) {
        await db.collection("categories").insertMany(transformed);
      }
      if (transformedVehicles.length) {
        await db.collection("vehicles").insertMany(transformedVehicles);
      }
      logger.info("Migrated categories and vehicles to ObjectId schema", {
        categories: transformed.length,
        vehicles: transformedVehicles.length,
      });
    }
  }

  // 3. Clear legacy sessions (they lacked `adminId`)
  if (collections.has("sessions")) {
    const legacySessionCount = await db
      .collection("sessions")
      .countDocuments({ adminId: { $exists: false } });
    if (legacySessionCount > 0) {
      await db.collection("sessions").deleteMany({ adminId: { $exists: false } });
      logger.info("Cleared legacy sessions without adminId", { count: legacySessionCount });
    }
  }

  // 4. Drop obsolete legacy collections
  for (const legacyName of ["settings", "counters"]) {
    if (collections.has(legacyName)) {
      await db.collection(legacyName).drop();
      logger.info("Dropped legacy collection", { collection: legacyName });
    }
  }

  // 5. Wait for index builds, sync production indexes, then enforce strict $jsonSchema validators
  await Promise.all([
    Admin.init(),
    SiteSetting.init(),
    Category.init(),
    Vehicle.init(),
    Session.init(),
  ]);
  await Promise.all([
    Admin.syncIndexes(),
    SiteSetting.syncIndexes(),
    Category.syncIndexes(),
    Vehicle.syncIndexes(),
    Session.syncIndexes(),
  ]);
  await ensureCollectionValidators();

  logger.info("Production MongoDB migration complete");
  await disconnectDatabase();
}

migrate().catch((err: unknown) => {
  logger.error("Migration failed", err);
  process.exit(1);
});
