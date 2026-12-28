import mongoose, { type Model, type Types } from "mongoose";

export interface ICategory {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new mongoose.Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 50 },
    slug: { type: String, required: true, trim: true, lowercase: true, minlength: 1, maxlength: 60 },
  },
  {
    versionKey: false,
    timestamps: true,
    collection: "categories",
  },
);

categorySchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);
categorySchema.index({ slug: 1 }, { unique: true });

export const Category: Model<ICategory> =
  (mongoose.models.Category as Model<ICategory>) ||
  mongoose.model<ICategory>("Category", categorySchema);
