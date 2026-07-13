import mongoose, { Schema, Document, Model } from 'mongoose';

// 1. Define the User interface representing a User document.
export interface IUser extends Document {
  name: string;
  email: string;
  reportCount: number;
  badge: 'Sentry' | 'Cyber Sentinel' | 'Scam Buster' | 'General Contributor';
  createdAt: Date;
  updatedAt: Date;
}

// 2. Create the Mongoose Schema
const UserSchema: Schema<IUser> = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    reportCount: {
      type: Number,
      default: 0,
    },
    badge: {
      type: String,
      enum: ['Sentry', 'Cyber Sentinel', 'Scam Buster', 'General Contributor'],
      default: 'General Contributor',
    }
  },
  {
    timestamps: true,
  }
);

// 3. Create and export the model
export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
