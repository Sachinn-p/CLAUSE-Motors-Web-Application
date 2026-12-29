import { z } from "zod";
import {
  MAX_VEHICLE_IMAGES,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  UNSAFE_OBJECT_KEYS,
} from "../utils/constants.js";

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid record ID.");

const phoneSchema = z
  .string()
  .trim()
  .regex(/^91[6-9]\d{9}$/, "Use 91 followed by ten mobile digits.");

const mapsUrlSchema = z
  .string()
  .trim()
  .max(400)
  .refine(
    (v) =>
      !v ||
      /^https:\/\/(maps\.app\.goo\.gl|maps\.google\.com|www\.google\.com|google\.com)\//i.test(v),
    "Use a verified Google Maps HTTPS link.",
  );

const emailSchema = z
  .string()
  .trim()
  .max(400)
  .refine((v) => !v || /^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(v), "Invalid email address.");

export const loginSchema = z.object({
  password: z.string().min(1, "Enter your password.").max(PASSWORD_MAX_LENGTH),
});

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password.").max(PASSWORD_MAX_LENGTH),
    next: z
      .string()
      .min(
        PASSWORD_MIN_LENGTH,
        `Password must be ${PASSWORD_MIN_LENGTH}–${PASSWORD_MAX_LENGTH} characters.`,
      )
      .max(
        PASSWORD_MAX_LENGTH,
        `Password must be ${PASSWORD_MIN_LENGTH}–${PASSWORD_MAX_LENGTH} characters.`,
      ),
    confirm: z.string().min(1, "Confirm your new password.").max(PASSWORD_MAX_LENGTH),
  })
  .refine((d) => d.next === d.confirm, {
    message: "New password and confirmation do not match.",
    path: ["confirm"],
  })
  .refine((d) => d.next !== d.current, {
    message: "Choose a password different from your current password.",
    path: ["next"],
  });

export const siteSettingsSchema = z.object({
  phone: phoneSchema,
  whatsapp: phoneSchema,
  email: emailSchema.default(""),
  website: z.string().trim().max(400, "Website must be 400 characters or fewer.").default(""),
  address: z.string().trim().max(400, "Address must be 400 characters or fewer.").default(""),
  hours: z.string().trim().max(400, "Hours must be 400 characters or fewer.").default(""),
  map: mapsUrlSchema.default(""),
  about: z.string().trim().max(1500, "About text must be 1500 characters or fewer.").default(""),
});

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required.")
    .max(50, "Category name must be 50 characters or fewer."),
});

const safeSpecsSchema = z
  .record(z.string(), z.string())
  .default({})
  .transform((entries, ctx): Record<string, string> => {
    const clean: Record<string, string> = {};
    for (const [rawKey, rawValue] of Object.entries(entries)) {
      const key = rawKey.trim();
      const value = rawValue.trim();
      if (!value) continue;
      if (!key || key.length > 60 || UNSAFE_OBJECT_KEYS.has(key)) {
        ctx.addIssue({
          code: "custom",
          message: `Invalid specification name: ${key || "(empty)"}`,
        });
        return z.NEVER;
      }
      if (value.length > 160) {
        ctx.addIssue({
          code: "custom",
          message: `Specification "${key}" must be 160 characters or fewer.`,
        });
        return z.NEVER;
      }
      clean[key] = value;
    }
    return clean;
  });

export const vehicleSchema = z
  .object({
    category: objectIdSchema,
    code: z
      .string()
      .trim()
      .min(1, "Model code is required.")
      .max(48, "Model code must be 48 characters or fewer."),
    min: z
      .number()
      .int("Minimum price must be a whole number.")
      .min(1, "Minimum price must be positive.")
      .max(99999999, "Minimum price is too high."),
    max: z
      .number()
      .int("Maximum price must be a whole number.")
      .min(1, "Maximum price must be positive.")
      .max(99999999, "Maximum price is too high."),
    description: z
      .string()
      .trim()
      .max(1200, "Description must be 1200 characters or fewer.")
      .default(""),
    specs: safeSpecsSchema,
    images: z
      .array(z.string().min(1))
      .min(1, "Provide at least one photo.")
      .max(MAX_VEHICLE_IMAGES, `Provide at most ${MAX_VEHICLE_IMAGES} photos.`),
    featured: z.boolean().default(false),
  })
  .refine((d) => d.min <= d.max, {
    message: "Minimum price cannot exceed maximum price.",
    path: ["max"],
  });

export const inquirySchema = z.object({
  vehicleId: objectIdSchema,
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(100, "Name must be 100 characters or fewer.")
    .regex(/^[A-Za-z][A-Za-z\s.'-]*$/, "Enter a valid name (letters and spaces only)."),
  phone: z
    .string()
    .trim()
    .transform((raw) => {
      const digits = raw.replace(/[\s\-()]/g, "").replace(/^\+/, "");
      if (/^91[6-9]\d{9}$/.test(digits)) return digits;
      if (/^0?[6-9]\d{9}$/.test(digits)) return `91${digits.slice(-10)}`;
      return digits;
    })
    .pipe(
      z
        .string()
        .regex(/^91[6-9]\d{9}$/, "Enter a valid 10-digit mobile number starting with 6–9.")
        .refine((v) => !/^91(\d)\1{9}$/.test(v), "Enter a valid mobile number."),
    ),
  location: z
    .string()
    .trim()
    .min(2, "Enter your city, district, or 6-digit pincode.")
    .max(120, "Location must be 120 characters or fewer.")
    .refine((v) => {
      if (/^\d+$/.test(v)) return /^[1-9]\d{5}$/.test(v);
      return /[A-Za-z].*[A-Za-z]/.test(v) && /^[A-Za-z0-9][A-Za-z0-9\s,.'-]*$/.test(v);
    }, "Enter a valid city, district, or 6-digit pincode."),
  agreedToTerms: z.literal(true, {
    message: "Please agree to the Terms and Conditions and Privacy Policy.",
  }),
});

export const idParamSchema = z.object({
  id: objectIdSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type VehicleInput = z.infer<typeof vehicleSchema>;
export type InquiryInput = z.infer<typeof inquirySchema>;
export type IdParam = z.infer<typeof idParamSchema>;
