import type { RequestHandler } from "express";
import { isDatabaseReady } from "../config/database.js";
import {
  createInquiry,
  getSiteSettings,
  getVehicleById,
  listCategories,
  listVehicles,
} from "../services/catalogService.js";
import type { AppConfig } from "../types/models.js";
import { PUBLIC_ROUTES } from "../utils/constants.js";
import type { IdParam, InquiryInput } from "../validators/schemas.js";

export interface PublicController {
  health: RequestHandler;
  getSite: RequestHandler;
  getCatalog: RequestHandler;
  getCategories: RequestHandler;
  getVehicles: RequestHandler;
  getVehicle: RequestHandler;
  createInquiry: RequestHandler;
  robots: RequestHandler;
  sitemap: RequestHandler;
}

export function createPublicController(config: AppConfig): PublicController {
  return {
    health(_req, res) {
      const dbReady = isDatabaseReady();
      res.status(dbReady ? 200 : 503).json({
        success: dbReady,
        data: {
          status: dbReady ? "ok" : "degraded",
          database: dbReady ? "connected" : "disconnected",
          uptime: Math.round(process.uptime()),
        },
      });
    },

    async getSite(_req, res) {
      const site = await getSiteSettings();
      res.json({
        success: true,
        data: { site },
      });
    },

    async getCatalog(_req, res) {
      const [site, categories, vehicles] = await Promise.all([
        getSiteSettings(),
        listCategories(),
        listVehicles(),
      ]);
      res.json({
        success: true,
        data: { site, categories, vehicles },
      });
    },

    async getCategories(_req, res) {
      const categories = await listCategories();
      res.json({ success: true, data: categories });
    },

    async getVehicles(req, res) {
      const search = typeof req.query.q === "string" ? req.query.q : "";
      const vehicles = await listVehicles({ search });
      const categoryFilter =
        typeof req.query.category === "string" ? req.query.category.trim() : "";
      const filtered = categoryFilter
        ? vehicles.filter((v) => v.name.toLowerCase() === categoryFilter.toLowerCase())
        : vehicles;
      res.json({ success: true, data: filtered });
    },

    async getVehicle(req, res) {
      const { id } = req.validatedParams as IdParam;
      const vehicle = await getVehicleById(id);
      res.json({ success: true, data: vehicle });
    },

    async createInquiry(req, res) {
      const inquiry = await createInquiry(req.validatedBody as InquiryInput);
      res.status(201).json({ success: true, data: inquiry });
    },

    robots(_req, res) {
      const body = `User-agent: *\nDisallow: /admin\nDisallow: /api/admin\nSitemap: ${config.origin}/sitemap.xml\n`;
      res.type("text/plain").send(body);
    },

    sitemap(_req, res) {
      const urls = PUBLIC_ROUTES.map(
        (route) => `  <url><loc>${config.origin}${route}</loc></url>`,
      ).join("\n");
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
      res.type("application/xml").send(xml);
    },
  };
}
