import mongoose, { type Model, type Types } from "mongoose";

export interface IVehiclePrice {
  min: number;
  max: number;
}

export interface IVehicle {
  _id: Types.ObjectId;
  categoryId: Types.ObjectId;
  code: string;
  slug: string;
  price: IVehiclePrice;
  images: string[];
  description: string;
  specs: Record<string, string>;
  approved: boolean;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const vehiclePriceSchema = new mongoose.Schema<IVehiclePrice>(
  {
    min: { type: Number, required: true, min: 1, max: 99999999 },
    max: { type: Number, required: true, min: 1, max: 99999999 },
  },
  { _id: false },
);

const vehicleSchema = new mongoose.Schema<IVehicle>(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Category" },
    code: { type: String, required: true, trim: true, minlength: 1, maxlength: 48 },
    slug: { type: String, required: true, trim: true, lowercase: true, minlength: 1, maxlength: 60 },
    price: {
      type: vehiclePriceSchema,
      required: true,
      validate: {
        validator: (p: IVehiclePrice) =>
          Number.isInteger(p.min) && Number.isInteger(p.max) && p.min <= p.max,
        message: "Minimum price must be an integer less than or equal to maximum price.",
      },
    },
    images: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) => Array.isArray(arr) && arr.length >= 1 && arr.length <= 5,
        message: "Provide between 1 and 5 vehicle images.",
      },
    },
    description: { type: String, default: "", maxlength: 1200 },
    specs: {
      type: mongoose.Schema.Types.Map,
      of: String,
      default: () => new Map<string, string>(),
    },
    approved: { type: Boolean, required: true, default: false },
    publishedAt: { type: Date, default: null },
  },
  {
    versionKey: false,
    minimize: false,
    timestamps: true,
    collection: "vehicles",
  },
);

vehicleSchema.index(
  { code: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);
vehicleSchema.index({ slug: 1 }, { unique: true });
vehicleSchema.index({ approved: 1, createdAt: 1 });
vehicleSchema.index({ categoryId: 1, approved: 1 });
vehicleSchema.index({ code: "text", description: "text" }, { name: "vehicle_search_text" });

export const Vehicle: Model<IVehicle> =
  (mongoose.models.Vehicle as Model<IVehicle>) ||
  mongoose.model<IVehicle>("Vehicle", vehicleSchema);
