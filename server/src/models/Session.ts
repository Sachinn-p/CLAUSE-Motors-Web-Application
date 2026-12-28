import mongoose, { type Model, type Types } from "mongoose";

export interface ISession {
  // SHA-256 hex digest of the cookie token (raw token never stored at rest)
  _id: string;
  adminId: Types.ObjectId;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new mongoose.Schema<ISession>(
  {
    _id: { type: String, required: true, match: /^[0-9a-f]{64}$/ },
    adminId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Admin" },
    expiresAt: { type: Date, required: true },
  },
  {
    versionKey: false,
    timestamps: true,
    collection: "sessions",
  },
);

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
sessionSchema.index({ adminId: 1 });

export const Session: Model<ISession> =
  (mongoose.models.Session as Model<ISession>) ||
  mongoose.model<ISession>("Session", sessionSchema);
