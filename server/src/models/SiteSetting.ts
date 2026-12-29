import mongoose, { type Model } from "mongoose";

export interface ISiteSetting {
  _id: "default";
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  hours: string;
  address: string;
  mapUrl: string;
  about: string;
  createdAt: Date;
  updatedAt: Date;
}

const siteSettingSchema = new mongoose.Schema<ISiteSetting>(
  {
    _id: { type: String, enum: ["default"], default: "default" },
    phone: { type: String, required: true, match: /^91[6-9]\d{9}$/ },
    whatsapp: { type: String, required: true, match: /^91[6-9]\d{9}$/ },
    email: { type: String, default: "", maxlength: 400 },
    website: { type: String, default: "", maxlength: 400 },
    hours: { type: String, default: "", maxlength: 400 },
    address: { type: String, default: "", maxlength: 400 },
    mapUrl: { type: String, default: "", maxlength: 400 },
    about: { type: String, default: "", maxlength: 1500 },
  },
  {
    versionKey: false,
    timestamps: true,
    collection: "site_settings",
  },
);

export const SiteSetting: Model<ISiteSetting> =
  (mongoose.models.SiteSetting as Model<ISiteSetting>) ||
  mongoose.model<ISiteSetting>("SiteSetting", siteSettingSchema);
