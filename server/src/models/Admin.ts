import mongoose, { type Model, type Types } from "mongoose";

export interface IAdmin {
  _id: Types.ObjectId;
  username: string;
  role: "owner";
  passwordHash: string;
  passwordSalt: string;
  passwordChangedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const adminSchema = new mongoose.Schema<IAdmin>(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 1,
      maxlength: 64,
    },
    role: {
      type: String,
      required: true,
      enum: ["owner"],
      default: "owner",
    },
    passwordHash: {
      type: String,
      required: true,
      match: /^[0-9a-f]{128}$/,
      select: false,
    },
    passwordSalt: {
      type: String,
      required: true,
      match: /^[0-9a-f]{64}$/,
      select: false,
    },
    passwordChangedAt: {
      type: Date,
      required: true,
      default: () => new Date(),
    },
  },
  {
    versionKey: false,
    timestamps: true,
    collection: "admins",
  },
);

adminSchema.index({ username: 1 }, { unique: true });

export const Admin: Model<IAdmin> =
  (mongoose.models.Admin as Model<IAdmin>) || mongoose.model<IAdmin>("Admin", adminSchema);
