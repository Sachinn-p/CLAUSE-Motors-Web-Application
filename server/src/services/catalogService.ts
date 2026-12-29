import mongoose from "mongoose";
import { Category, type ICategory } from "../models/Category.js";
import { Inquiry, type IInquiry } from "../models/Inquiry.js";
import { SiteSetting } from "../models/SiteSetting.js";
import { Vehicle, type IVehicle } from "../models/Vehicle.js";
import type {
  CategoryDto,
  InquiryDto,
  SiteSettings,
  VehicleDto,
  VehiclePayload,
} from "../types/models.js";
import { AppError } from "../utils/AppError.js";
import { SITE_DEFAULTS } from "../utils/constants.js";
import { saveUploadedJpeg } from "../utils/imageStorage.js";
import { toSlug } from "../utils/slug.js";
import type { InquiryInput } from "../validators/schemas.js";

interface ListOptions {
  search?: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeSpecs(raw: unknown): Record<string, string> {
  if (!raw) return {};
  if (raw instanceof Map) {
    return Object.fromEntries(raw.entries()) as Record<string, string>;
  }
  if (typeof raw === "object") {
    return { ...(raw as Record<string, string>) };
  }
  return {};
}

function formatCategory(doc: ICategory): CategoryDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

function formatVehicle(doc: IVehicle, categoryMap: Map<string, string>): VehicleDto {
  const categoryId = doc.categoryId.toString();
  return {
    id: doc._id.toString(),
    category: categoryId,
    name: categoryMap.get(categoryId) || "Uncategorized",
    code: doc.code,
    slug: doc.slug,
    min: doc.price.min,
    max: doc.price.max,
    images: Array.isArray(doc.images) ? doc.images : [],
    description: doc.description || "",
    specs: normalizeSpecs(doc.specs),
    approved: Boolean(doc.approved),
    publishedAt: doc.publishedAt ? doc.publishedAt.toISOString() : null,
    createdAt: doc.createdAt?.toISOString(),
    updatedAt: doc.updatedAt?.toISOString(),
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const doc = await SiteSetting.findById("default").lean();
  if (!doc) return { ...SITE_DEFAULTS };
  return {
    phone: doc.phone,
    whatsapp: doc.whatsapp,
    email: doc.email || "",
    hours: doc.hours || "",
    address: doc.address || "",
    map: doc.mapUrl || "",
    about: doc.about || "",
  };
}

export async function updateSiteSettings(data: SiteSettings): Promise<SiteSettings> {
  await SiteSetting.updateOne(
    { _id: "default" },
    {
      $set: {
        phone: data.phone,
        whatsapp: data.whatsapp,
        email: data.email,
        hours: data.hours,
        address: data.address,
        mapUrl: data.map,
        about: data.about,
      },
    },
    { upsert: true, runValidators: true },
  );
  return data;
}

export async function listCategories(): Promise<CategoryDto[]> {
  const rows = await Category.find().sort({ createdAt: 1, _id: 1 }).lean();
  return rows.map(formatCategory);
}

export async function createCategory(name: string): Promise<CategoryDto> {
  const doc = await Category.create({ name, slug: toSlug(name) });
  return formatCategory(doc.toObject());
}

export async function updateCategory(id: string, name: string): Promise<CategoryDto> {
  const updated = await Category.findByIdAndUpdate(
    id,
    { $set: { name, slug: toSlug(name) } },
    { returnDocument: "after", runValidators: true },
  ).lean();
  if (!updated) {
    throw new AppError(404, "Category not found.", "NOT_FOUND");
  }
  return formatCategory(updated);
}

export async function deleteCategory(id: string): Promise<{ deleted: true; id: string }> {
  const categoryId = new mongoose.Types.ObjectId(id);
  const exists = await Category.exists({ _id: categoryId });
  if (!exists) {
    throw new AppError(404, "Category not found.", "NOT_FOUND");
  }
  const inUse = await Vehicle.exists({ categoryId });
  if (inUse) {
    throw new AppError(
      409,
      "Cannot delete a category that still has models. Reassign or delete those models first.",
      "CATEGORY_IN_USE",
    );
  }
  await Category.deleteOne({ _id: categoryId });
  return { deleted: true, id };
}

export async function listVehicles({ search = "" }: ListOptions = {}): Promise<VehicleDto[]> {
  const filter: Record<string, unknown> = {};
  const trimmedSearch = search.trim().slice(0, 100);
  if (trimmedSearch) {
    const pattern = new RegExp(escapeRegex(trimmedSearch), "i");
    filter.$or = [{ code: pattern }, { description: pattern }];
  }
  const [categories, rows] = await Promise.all([
    Category.find().lean(),
    Vehicle.find(filter).sort({ createdAt: 1, _id: 1 }).lean(),
  ]);
  const categoryMap = new Map<string, string>(
    categories.map((c) => [c._id.toString(), c.name]),
  );
  return rows.map((row) => formatVehicle(row, categoryMap));
}

export async function getVehicleById(id: string): Promise<VehicleDto> {
  const objectId = new mongoose.Types.ObjectId(id);
  const [doc, categories] = await Promise.all([
    Vehicle.findById(objectId).lean(),
    Category.find().lean(),
  ]);
  if (!doc) {
    throw new AppError(404, "Vehicle not found.", "NOT_FOUND");
  }
  const categoryMap = new Map<string, string>(
    categories.map((c) => [c._id.toString(), c.name]),
  );
  return formatVehicle(doc, categoryMap);
}

function resolveVehicleImages(
  images: string[],
  existingImages: string[],
  imagesDir: string,
): string[] {
  const existingSet = new Set(existingImages);
  return images.map((item) => {
    if (existingSet.has(item)) return item;
    return saveUploadedJpeg(item, imagesDir);
  });
}

export async function createVehicle(
  payload: VehiclePayload,
  imagesDir: string,
): Promise<VehicleDto> {
  const categoryId = new mongoose.Types.ObjectId(payload.category);
  const category = await Category.findById(categoryId).lean();
  if (!category) {
    throw new AppError(400, "Select a valid category.", "INVALID_CATEGORY");
  }

  const images = resolveVehicleImages(payload.images, [], imagesDir);
  const doc = await Vehicle.create({
    categoryId,
    code: payload.code,
    slug: toSlug(payload.code),
    price: { min: payload.min, max: payload.max },
    images,
    description: payload.description,
    specs: payload.specs,
    approved: payload.approved,
    publishedAt: payload.approved ? new Date() : null,
  });

  const categoryMap = new Map<string, string>([[category._id.toString(), category.name]]);
  return formatVehicle(doc.toObject(), categoryMap);
}

export async function updateVehicle(
  id: string,
  payload: VehiclePayload,
  imagesDir: string,
): Promise<VehicleDto> {
  const objectId = new mongoose.Types.ObjectId(id);
  const existing = await Vehicle.findById(objectId).lean();
  if (!existing) {
    throw new AppError(404, "Model not found.", "NOT_FOUND");
  }

  const categoryId = new mongoose.Types.ObjectId(payload.category);
  const category = await Category.findById(categoryId).lean();
  if (!category) {
    throw new AppError(400, "Select a valid category.", "INVALID_CATEGORY");
  }

  const images = resolveVehicleImages(payload.images, existing.images, imagesDir);
  const publishedAt = payload.approved ? existing.publishedAt ?? new Date() : null;

  const updated = await Vehicle.findByIdAndUpdate(
    objectId,
    {
      $set: {
        categoryId,
        code: payload.code,
        slug: toSlug(payload.code),
        price: { min: payload.min, max: payload.max },
        images,
        description: payload.description,
        specs: payload.specs,
        approved: payload.approved,
        publishedAt,
      },
    },
    { returnDocument: "after", runValidators: true },
  ).lean();

  if (!updated) {
    throw new AppError(404, "Model not found.", "NOT_FOUND");
  }

  const categoryMap = new Map<string, string>([[category._id.toString(), category.name]]);
  return formatVehicle(updated, categoryMap);
}

export async function deleteVehicle(id: string): Promise<{ deleted: true; id: string }> {
  const objectId = new mongoose.Types.ObjectId(id);
  const deleted = await Vehicle.findByIdAndDelete(objectId).lean();
  if (!deleted) {
    throw new AppError(404, "Model not found.", "NOT_FOUND");
  }
  return { deleted: true, id };
}

export async function isImageVisible(filename: string): Promise<boolean> {
  return Boolean(await Vehicle.exists({ images: filename }));
}

function formatInquiry(doc: IInquiry): InquiryDto {
  return {
    id: doc._id.toString(),
    vehicleId: doc.vehicleId.toString(),
    vehicleCode: doc.vehicleCode,
    vehicleName: doc.vehicleName,
    name: doc.name,
    phone: doc.phone,
    location: doc.location,
    agreedToTerms: Boolean(doc.agreedToTerms),
    createdAt: doc.createdAt?.toISOString(),
  };
}

export async function createInquiry(payload: InquiryInput): Promise<InquiryDto> {
  const vehicle = await getVehicleById(payload.vehicleId);
  const doc = await Inquiry.create({
    vehicleId: new mongoose.Types.ObjectId(vehicle.id),
    vehicleCode: vehicle.code,
    vehicleName: vehicle.name,
    name: payload.name,
    phone: payload.phone,
    location: payload.location,
    agreedToTerms: payload.agreedToTerms,
  });
  return formatInquiry(doc.toObject());
}

export async function listInquiries(): Promise<InquiryDto[]> {
  const rows = await Inquiry.find().sort({ createdAt: -1, _id: -1 }).lean();
  return rows.map(formatInquiry);
}

export async function deleteInquiry(id: string): Promise<{ deleted: true; id: string }> {
  const objectId = new mongoose.Types.ObjectId(id);
  const deleted = await Inquiry.findByIdAndDelete(objectId).lean();
  if (!deleted) {
    throw new AppError(404, "Inquiry not found.", "NOT_FOUND");
  }
  return { deleted: true, id };
}
