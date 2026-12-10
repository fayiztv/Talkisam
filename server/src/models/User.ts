import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type Role = 'superAdmin' | 'admin' | 'employee';

export interface IUser {
  firebaseUid: string;
  email: string;
  name: string;
  role: Role;
  managerId: Types.ObjectId | null;
  department: string;
  phone?: string;
  isActive: boolean;
  createdBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserDocument extends IUser, Document {
  _id: Types.ObjectId;
}

const userSchema = new Schema<IUserDocument>(
  {
    firebaseUid: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['superAdmin', 'admin', 'employee'],
      required: true,
    },
    managerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    department: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        delete ret.firebaseUid;
        return ret;
      },
    },
  }
);

userSchema.index({ firebaseUid: 1 }, { unique: true });
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1, isActive: 1, createdAt: -1 });
userSchema.index({ managerId: 1, isActive: 1, createdAt: -1 });

export const User = mongoose.model<IUserDocument>('User', userSchema);
