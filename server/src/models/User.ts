import bcrypt from 'bcryptjs';
import { Model, Schema, model } from 'mongoose';

export interface IUser {
  _id: string;
  email: string;
  passwordHash: string;
  role: 'candidate' | 'employer';
  createdAt: Date;
  updatedAt: Date;
}

interface IUserMethods {
  comparePassword(plain: string): Promise<boolean>;
}

type UserModel = Model<IUser, Record<string, never>, IUserMethods>;

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['candidate', 'employer'], required: true },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function (plain: string): Promise<boolean> {
  return bcrypt.compare(plain, this.passwordHash as string);
};

export const User = model<IUser, UserModel>('User', userSchema);
