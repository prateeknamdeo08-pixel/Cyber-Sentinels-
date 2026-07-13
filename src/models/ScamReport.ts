import mongoose, { Schema, Document, Model } from 'mongoose';

// 1. Define the TypeScript interface representing a Scam Report document.
export interface IScamReport extends Document {
  title: string;
  category: string; // scam type, e.g. 'phishing', 'identity_theft', 'investment', etc.
  locationName: string; // descriptive location e.g., "Seattle, WA" or "Online"
  location: {
    lat: number;
    lng: number;
  };
  description: string;
  reporterName?: string;
  dateOccurred: Date;
  status: 'pending' | 'verified' | 'flagged';
  upvotes: number;
  createdAt: Date;
  updatedAt: Date;
}

// 2. Create the Mongoose Schema corresponding to the interface.
const ScamReportSchema: Schema<IScamReport> = new Schema<IScamReport>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category (scam type) is required'],
      index: true,
      enum: {
        values: [
          'Phishing/Email',
          'Phone Call/SMS',
          'Online Marketplace',
          'Crypto/Investment',
          'Impersonation',
          'Tech Support',
          'Identity Theft',
          'Other',
        ],
        message: '{VALUE} is not a valid scam category',
      },
    },
    locationName: {
      type: String,
      required: [true, 'Location name is required'],
      trim: true,
    },
    location: {
      lat: {
        type: Number,
        required: [true, 'Latitude is required'],
        min: [-90, 'Latitude must be between -90 and 90'],
        max: [90, 'Latitude must be between -90 and 90'],
      },
      lng: {
        type: Number,
        required: [true, 'Longitude is required'],
        min: [-180, 'Longitude must be between -180 and 180'],
        max: [180, 'Longitude must be between -180 and 180'],
      },
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    reporterName: {
      type: String,
      default: 'Anonymous',
      trim: true,
    },
    dateOccurred: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['pending', 'verified', 'flagged'],
      default: 'pending',
    },
    upvotes: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt fields
  }
);

// Add text index for easier search across title and description
ScamReportSchema.index({ title: 'text', description: 'text' });

// 3. Create and export the model.
// Checks if the model already exists before creating to prevent compilation issues during hot-reloads
export const ScamReport: Model<IScamReport> =
  mongoose.models.ScamReport || mongoose.model<IScamReport>('ScamReport', ScamReportSchema);
