import mongoose, { Schema, type Model } from 'mongoose';
import type { IUser, UserRole } from '../types';

interface UserDocument extends IUser {
  __v?: number;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      required: true,
      enum: ['admin', 'user'] satisfies UserRole[],
      default: 'user'
    },
    age: {
      type: Number,
      required: true,
      min: 18,
      max: 150
    },
    profilePicture: { type: String, default: undefined },
    profilePictureFileId: { type: String, default: undefined },
    passwordResetToken: { type: String, default: undefined },
    passwordResetExpires: { type: Date, default: undefined }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Partial<UserDocument>) {
        delete ret.__v;
        delete ret.password;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        return ret;
      }
    }
  }
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ createdAt: -1 });
userSchema.index({ name: 'text', email: 'text' });

export const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);
