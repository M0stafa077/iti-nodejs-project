import mongoose, { Schema, type Model } from 'mongoose';
import type { IUser, UserRole } from '../types/index';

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
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Partial<UserDocument>) {
        delete ret.__v;
        delete ret.password;
        return ret;
      }
    }
  }
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ createdAt: -1 });

export const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);
