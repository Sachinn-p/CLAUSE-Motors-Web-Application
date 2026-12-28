import type { RequestHandler } from "express";
import { isDatabaseReady } from "../config/database.js";
import {
  getSiteSettings,
  getVehicleById,
  listCategories,
  listVehicles,
} from "../services/catalogService.js";
import type { AppConfig } from "../types/models.js";
import { PUBLIC_ROUTES } from "../utils/constants.js";
import type { IdParam } from "../validators/schemas.js";

export interface PublicController {
  health: RequestHandler;
  getSite: RequestHandler;
  getCatalog: RequestHandler;
  getCategories: RequestHandler;
  getVehicles: RequestHandler;
  getVehicle: RequestHandler;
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
          live: config.live,
          uptime: Math.round(process.uptime()),
        },
      });
    },

    async getSite(_req, res) {
      const site = await getSiteSettings();
      res.json({
        success: true,
        data: { site, live: config.live },
      });
    },

    async getCatalog(_req, res) {
      const [site, categories, vehicles] = await Promise.all([
        getSiteSettings(),
        listCategories(),
        listVehicles({ includeDrafts: false, live: config.live }),
      ]);
      res.json({
        success: true,
        data: { site, categories, vehicles, live: config.live },
      });
    },

    async getCategories(_req, res) {
      const categories = await listCategories();
      res.json({ success: true, data: categories });
    },

    async getVehicles(req, res) {
      const search = typeof req.query.q === "string" ? req.query.q : "";
      const vehicles = await listVehicles({
        includeDrafts: false,
        live: config.live,
        search,
      });
      const categoryFilter =
        typeof req.query.category === "string" ? req.query.category.trim() : "";
      const filtered = categoryFilter
        ? vehicles.filter((v) => v.name.toLowerCase() === categoryFilter.toLowerCase())
        : vehicles;
      res.json({ success: true, data: filtered });
    },

    async getVehicle(req, res) {
      const { id } = req.validatedParams as IdParam;
      const vehicle = await getVehicleById(id, {
        includeDrafts: false,
        live: config.live,
      });
      res.json({ success: true, data: vehicle });
    },

    robots(_req, res) {
      const body = config.live
        ? `User-agent: *\nDisallow: /admin\nDisallow: /api/admin\nSitemap: ${config.origin}/sitemap.xml\n`
        : "User-agent: *\nDisallow: /\n";
      res.type("text/plain").send(body);
    },

    sitemap(_req, res, next) {
      if (!config.live) {
        next();
        return;
      }
      const urls = PUBLIC_ROUTES.map(
        (route) => `  <url><loc>${config.origin}${route}</loc></url>`,
      ).join("\n");
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
      res.type("application/xml").send(xml);
    },
  };
}
