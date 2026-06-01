import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import * as authService from './auth.service';

process.env.JWT_SECRET = 'test_secret';
process.env.JWT_EXPIRES_IN = '1h';

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

afterEach(async () => {
  await mongoose.connection.dropDatabase();
});

describe('authService.register', () => {
  it('creates a user with a hashed password (not plain text)', async () => {
    const { token } = await authService.register('a@test.com', 'password123', 'candidate');
    expect(token).toBeTruthy();

    const { User } = await import('../models/User');
    const user = await User.findOne({ email: 'a@test.com' }).select('+passwordHash');
    expect(user).toBeTruthy();
    expect(user!.passwordHash).not.toBe('password123');
    expect(user!.passwordHash.startsWith('$2')).toBe(true);
  });

  it('throws DUPLICATE_EMAIL if email already exists', async () => {
    await authService.register('dup@test.com', 'password123', 'candidate');
    const err = await authService.register('dup@test.com', 'password123', 'candidate').catch(e => e);
    expect((err as { code: string }).code).toBe('DUPLICATE_EMAIL');
  });

  it('returns a JWT that decodes to the correct userId and role', async () => {
    const { token, role } = await authService.register('jwt@test.com', 'password123', 'employer');
    const payload = jwt.verify(token, 'test_secret') as { userId: string; role: string };
    expect(payload.role).toBe('employer');
    expect(role).toBe('employer');
    expect(typeof payload.userId).toBe('string');
  });
});

describe('authService.login', () => {
  beforeEach(async () => {
    await authService.register('login@test.com', 'password123', 'candidate');
  });

  it('returns a JWT for correct credentials', async () => {
    const { token } = await authService.login('login@test.com', 'password123');
    expect(token).toBeTruthy();
    const payload = jwt.verify(token, 'test_secret') as { role: string };
    expect(payload.role).toBe('candidate');
  });

  it('throws INVALID_CREDENTIALS for wrong password', async () => {
    const err = await authService.login('login@test.com', 'wrongpass').catch(e => e);
    expect((err as { code: string }).code).toBe('INVALID_CREDENTIALS');
  });

  it('throws INVALID_CREDENTIALS for non-existent email', async () => {
    const err = await authService.login('nobody@test.com', 'password123').catch(e => e);
    expect((err as { code: string }).code).toBe('INVALID_CREDENTIALS');
  });
});
