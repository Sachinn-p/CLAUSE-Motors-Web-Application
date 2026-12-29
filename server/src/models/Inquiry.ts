import mongoose, { type Model, type Types } from "mongoose";

export interface IInquiry {
  _id: Types.ObjectId;
  vehicleId: Types.ObjectId;
  vehicleCode: string;
  vehicleName: string;
  name: string;
  phone: string;
  location: string;
  agreedToTerms: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const inquirySchema = new mongoose.Schema<IInquiry>(
  {
    vehicleId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Vehicle" },
    vehicleCode: { type: String, required: true, trim: true, minlength: 1, maxlength: 48 },
    vehicleName: { type: String, required: true, trim: true, minlength: 1, maxlength: 50 },
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    phone: {
      type: String,
      required: true,
      trim: true,
      match: /^91[6-9]\d{9}$/,
    },
    location: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    agreedToTerms: {
      type: Boolean,
      required: true,
      validate: {
        validator: (v: boolean) => v === true,
        message: "You must agree to the Terms and Conditions and Privacy Policy.",
      },
    },
  },
  {
    versionKey: false,
    timestamps: true,
    collection: "inquiries",
  },
);

inquirySchema.index({ createdAt: -1, _id: -1 });
inquirySchema.index({ vehicleId: 1, createdAt: -1 });

export const Inquiry: Model<IInquiry> =
  (mongoose.models.Inquiry as Model<IInquiry>) ||
  mongoose.model<IInquiry>("Inquiry", inquirySchema);
