import type { RequestHandler } from "express";
import {
  createCategory,
  createVehicle,
  deleteCategory,
  deleteInquiry,
  deleteVehicle,
  getSiteSettings,
  listCategories,
  listInquiries,
  listVehicles,
  updateCategory,
  updateSiteSettings,
  updateVehicle,
} from "../services/catalogService.js";
import type { AppConfig } from "../types/models.js";
import type {
  CategoryInput,
  IdParam,
  SiteSettingsInput,
  VehicleInput,
} from "../validators/schemas.js";

export interface AdminController {
  getOverview: RequestHandler;
  updateSite: RequestHandler;
  createCategory: RequestHandler;
  updateCategory: RequestHandler;
  deleteCategory: RequestHandler;
  createVehicle: RequestHandler;
  updateVehicle: RequestHandler;
  deleteVehicle: RequestHandler;
  deleteInquiry: RequestHandler;
}

export function createAdminController(config: AppConfig): AdminController {
  return {
    async getOverview(_req, res) {
      const [site, categories, vehicles, inquiries] = await Promise.all([
        getSiteSettings(),
        listCategories(),
        listVehicles(),
        listInquiries(),
      ]);
      res.json({
        success: true,
        data: { site, categories, vehicles, inquiries },
      });
    },

    async updateSite(req, res) {
      const site = await updateSiteSettings(req.validatedBody as SiteSettingsInput);
      res.json({ success: true, data: site });
    },

    async createCategory(req, res) {
      const { name } = req.validatedBody as CategoryInput;
      const category = await createCategory(name);
      res.status(201).json({ success: true, data: category });
    },

    async updateCategory(req, res) {
      const { id } = req.validatedParams as IdParam;
      const { name } = req.validatedBody as CategoryInput;
      const category = await updateCategory(id, name);
      res.json({ success: true, data: category });
    },

    async deleteCategory(req, res) {
      const { id } = req.validatedParams as IdParam;
      const result = await deleteCategory(id);
      res.json({ success: true, data: result });
    },

    async createVehicle(req, res) {
      const vehicle = await createVehicle(req.validatedBody as VehicleInput, config.imagesDir);
      res.status(201).json({ success: true, data: vehicle });
    },

    async updateVehicle(req, res) {
      const { id } = req.validatedParams as IdParam;
      const vehicle = await updateVehicle(
        id,
        req.validatedBody as VehicleInput,
        config.imagesDir,
      );
      res.json({ success: true, data: vehicle });
    },

    async deleteVehicle(req, res) {
      const { id } = req.validatedParams as IdParam;
      const result = await deleteVehicle(id);
      res.json({ success: true, data: result });
    },

    async deleteInquiry(req, res) {
      const { id } = req.validatedParams as IdParam;
      const result = await deleteInquiry(id);
      res.json({ success: true, data: result });
    },
  };
}
