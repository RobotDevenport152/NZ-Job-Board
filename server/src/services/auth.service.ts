import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { User } from '../models/User';

const signToken = (userId: string, role: 'candidate' | 'employer'): string =>
  jwt.sign(
    { userId, role },
    process.env.JWT_SECRET as string,
    { expiresIn: process.env.JWT_EXPIRES_IN ?? '7d' } as unknown as SignOptions
  );

export async function register(
  email: string,
  password: string,
  role: 'candidate' | 'employer'
): Promise<{ token: string; role: 'candidate' | 'employer' }> {
  const existing = await User.findOne({ email });
  if (existing) {
    throw Object.assign(new Error('Email already registered'), { code: 'DUPLICATE_EMAIL' });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ email, passwordHash, role });

  return { token: signToken(user._id.toString(), user.role), role: user.role };
}

export async function login(
  email: string,
  password: string
): Promise<{ token: string; role: 'candidate' | 'employer' }> {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw Object.assign(new Error('Invalid credentials'), { code: 'INVALID_CREDENTIALS' });
  }

  const match = await user.comparePassword(password);
  if (!match) {
    throw Object.assign(new Error('Invalid credentials'), { code: 'INVALID_CREDENTIALS' });
  }

  return { token: signToken(user._id.toString(), user.role), role: user.role };
}
