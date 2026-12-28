import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ensureCollectionValidators } from "../config/schemaValidators.js";
import { Admin } from "../models/Admin.js";
import { Category } from "../models/Category.js";
import { Session } from "../models/Session.js";
import { SiteSetting } from "../models/SiteSetting.js";
import { Vehicle } from "../models/Vehicle.js";
import type { AppConfig } from "../types/models.js";
import {
  SEED_CATEGORY_NAME,
  SEED_VEHICLES,
  SITE_DEFAULTS,
} from "../utils/constants.js";
import { ensureImagesDir } from "../utils/imageStorage.js";
import { logger } from "../utils/logger.js";
import { toSlug } from "../utils/slug.js";
import {
  destroyAllSessions,
  hasOwnerPassword,
  setOwnerPassword,
} from "./authService.js";

export async function initializeIndexes(): Promise<void> {
  // Wait for Mongoose auto-index builds before running collMod validators
  await Promise.all([
    Admin.init(),
    SiteSetting.init(),
    Category.init(),
    Vehicle.init(),
    Session.init(),
  ]);
  await ensureCollectionValidators();
}

export async function seedDatabase(config: AppConfig): Promise<void> {
  ensureImagesDir(config.imagesDir);
  await initializeIndexes();

  const existingSite = await SiteSetting.findById("default").lean();
  if (!existingSite) {
    let defaultCategory = await Category.findOne().sort({ createdAt: 1 }).lean();
    if (!defaultCategory) {
      const created = await Category.create({
        name: SEED_CATEGORY_NAME,
        slug: toSlug(SEED_CATEGORY_NAME),
      });
      defaultCategory = created.toObject();
    }

    const existingVehicles = await Vehicle.find().select({ code: 1 }).lean();
    const existingCodes = new Set(existingVehicles.map((v) => v.code.toLowerCase()));

    for (const seedVehicle of SEED_VEHICLES) {
      for (const filename of seedVehicle.photos) {
        const src = path.join(config.seedDir, filename);
        const dest = path.join(config.imagesDir, filename);
        if (fs.existsSync(src) && !fs.existsSync(dest)) {
          fs.copyFileSync(src, dest);
        }
      }
      if (!existingCodes.has(seedVehicle.code.toLowerCase())) {
        await Vehicle.create({
          categoryId: defaultCategory._id,
          code: seedVehicle.code,
          slug: toSlug(seedVehicle.code),
          price: { min: seedVehicle.min, max: seedVehicle.max },
          images: [...seedVehicle.photos],
          description: "",
          specs: {},
          approved: false,
          publishedAt: null,
        });
      }
    }

    await SiteSetting.updateOne(
      { _id: "default" },
      {
        $set: {
          phone: SITE_DEFAULTS.phone,
          whatsapp: SITE_DEFAULTS.whatsapp,
          email: SITE_DEFAULTS.email,
          hours: SITE_DEFAULTS.hours,
          address: SITE_DEFAULTS.address,
          mapUrl: SITE_DEFAULTS.map,
          about: SITE_DEFAULTS.about,
        },
      },
      { upsert: true, runValidators: true },
    );
    logger.info("Seeded initial catalogue data", { vehicles: SEED_VEHICLES.length });
  }

  const ownerExists = await hasOwnerPassword();
  if (!ownerExists || config.resetAdmin) {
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
}
