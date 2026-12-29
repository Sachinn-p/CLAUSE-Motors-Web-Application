import mongoose from "mongoose";
import { Admin } from "../models/Admin.js";
import { Category } from "../models/Category.js";
import { Inquiry } from "../models/Inquiry.js";
import { Session } from "../models/Session.js";
import { SiteSetting } from "../models/SiteSetting.js";
import { Vehicle } from "../models/Vehicle.js";
import { logger } from "../utils/logger.js";

const COLLECTION_VALIDATORS: Record<string, Record<string, unknown>> = {
  admins: {
    $jsonSchema: {
      bsonType: "object",
      required: ["_id", "username", "role", "passwordHash", "passwordSalt", "passwordChangedAt"],
      additionalProperties: false,
      properties: {
        _id: { bsonType: "objectId" },
        username: { bsonType: "string", minLength: 1, maxLength: 64 },
        role: { enum: ["owner"] },
        passwordHash: { bsonType: "string", pattern: "^[0-9a-f]{128}$" },
        passwordSalt: { bsonType: "string", pattern: "^[0-9a-f]{64}$" },
        passwordChangedAt: { bsonType: "date" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
      },
    },
  },
  site_settings: {
    $jsonSchema: {
      bsonType: "object",
      required: ["_id", "phone", "whatsapp", "email", "hours", "address", "mapUrl", "about"],
      additionalProperties: false,
      properties: {
        _id: { enum: ["default"] },
        phone: { bsonType: "string", pattern: "^91[6-9][0-9]{9}$" },
        whatsapp: { bsonType: "string", pattern: "^91[6-9][0-9]{9}$" },
        email: { bsonType: "string", maxLength: 400 },
        website: { bsonType: "string", maxLength: 400 },
        hours: { bsonType: "string", maxLength: 400 },
        address: { bsonType: "string", maxLength: 400 },
        mapUrl: { bsonType: "string", maxLength: 400 },
        about: { bsonType: "string", maxLength: 1500 },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
      },
    },
  },
  categories: {
    $jsonSchema: {
      bsonType: "object",
      required: ["_id", "name", "slug"],
      additionalProperties: false,
      properties: {
        _id: { bsonType: "objectId" },
        name: { bsonType: "string", minLength: 1, maxLength: 50 },
        slug: { bsonType: "string", minLength: 1, maxLength: 60 },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
      },
    },
  },
  vehicles: {
    $jsonSchema: {
      bsonType: "object",
      required: ["_id", "categoryId", "code", "slug", "price", "images", "description", "specs"],
      additionalProperties: false,
      properties: {
        _id: { bsonType: "objectId" },
        categoryId: { bsonType: "objectId" },
        code: { bsonType: "string", minLength: 1, maxLength: 48 },
        slug: { bsonType: "string", minLength: 1, maxLength: 60 },
        price: {
          bsonType: "object",
          required: ["min", "max"],
          additionalProperties: false,
          properties: {
            min: { bsonType: ["int", "long", "double"], minimum: 1, maximum: 99999999 },
            max: { bsonType: ["int", "long", "double"], minimum: 1, maximum: 99999999 },
          },
        },
        images: {
          bsonType: "array",
          minItems: 1,
          maxItems: 5,
          items: { bsonType: "string", minLength: 1 },
        },
        description: { bsonType: "string", maxLength: 1200 },
        specs: {
          bsonType: "object",
          additionalProperties: { bsonType: "string", maxLength: 160 },
        },
        featured: { bsonType: "bool" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
      },
    },
  },
  inquiries: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "_id",
        "vehicleId",
        "vehicleCode",
        "vehicleName",
        "name",
        "phone",
        "location",
        "agreedToTerms",
      ],
      additionalProperties: false,
      properties: {
        _id: { bsonType: "objectId" },
        vehicleId: { bsonType: "objectId" },
        vehicleCode: { bsonType: "string", minLength: 1, maxLength: 48 },
        vehicleName: { bsonType: "string", minLength: 1, maxLength: 50 },
        name: { bsonType: "string", minLength: 1, maxLength: 100 },
        phone: { bsonType: "string", pattern: "^91[6-9][0-9]{9}$" },
        location: { bsonType: "string", minLength: 2, maxLength: 120 },
        agreedToTerms: { enum: [true] },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
      },
    },
  },
  sessions: {
    $jsonSchema: {
      bsonType: "object",
      required: ["_id", "adminId", "expiresAt"],
      additionalProperties: false,
      properties: {
        _id: { bsonType: "string", pattern: "^[0-9a-f]{64}$" },
        adminId: { bsonType: "objectId" },
        expiresAt: { bsonType: "date" },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" },
      },
    },
  },
};

export async function ensureCollectionValidators(): Promise<void> {
  const db = mongoose.connection.db;
  if (!db) return;

  const existing = new Set((await db.listCollections().toArray()).map((c) => c.name));

  for (const [name, validator] of Object.entries(COLLECTION_VALIDATORS)) {
    const options = {
      validator,
      validationLevel: "strict" as const,
      validationAction: "error" as const,
    };

    if (existing.has(name)) {
      await db.command({ collMod: name, ...options });
    } else {
      await db.createCollection(name, options);
    }
  }

  await db.collection("vehicles").updateMany(
    { $or: [{ approved: { $exists: true } }, { publishedAt: { $exists: true } }] },
    { $unset: { approved: "", publishedAt: "" } },
  );

  logger.info("MongoDB collection schema validators enforced", {
    collections: Object.keys(COLLECTION_VALIDATORS),
  });
}

export async function initializeDatabase(): Promise<void> {
  await Promise.all([
    Admin.init(),
    SiteSetting.init(),
    Category.init(),
    Vehicle.init(),
    Inquiry.init(),
    Session.init(),
  ]);
  await ensureCollectionValidators();
}
