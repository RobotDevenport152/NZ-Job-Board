import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../index';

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

const validProfile = {
  visaStatus: 'WORK_VISA_OPEN',
  skills: ['React', 'Node.js'],
  experienceYears: 3,
  experience: [],
  education: [],
  headline: 'Full-stack developer',
};

async function registerAndGetToken(email: string, role: 'employer' | 'candidate') {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password: 'password123', role });
  return res.body.data.token as string;
}

describe('POST /api/v1/profiles', () => {
  it('candidate can create/update their profile → 200', async () => {
    const token = await registerAndGetToken('cand1@test.com', 'candidate');
    const res = await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${token}`)
      .send(validProfile);
    expect(res.status).toBe(200);
    expect(res.body.data.visaStatus).toBe('WORK_VISA_OPEN');
    expect(res.body.data.headline).toBe(validProfile.headline);
  });

  it('upserting again updates the existing profile rather than creating a new one', async () => {
    const token = await registerAndGetToken('cand2@test.com', 'candidate');
    await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${token}`)
      .send(validProfile);

    const res = await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...validProfile, headline: 'Updated headline' });

    expect(res.status).toBe(200);
    expect(res.body.data.headline).toBe('Updated headline');
  });

  it('employer cannot create a candidate profile → 403', async () => {
    const token = await registerAndGetToken('emp1@test.com', 'employer');
    const res = await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${token}`)
      .send(validProfile);
    expect(res.status).toBe(403);
  });

  it('unauthenticated request cannot create a profile → 401', async () => {
    const res = await request(app).post('/api/v1/profiles').send(validProfile);
    expect(res.status).toBe(401);
  });

  it('candidate gets 422 for missing visaStatus', async () => {
    const token = await registerAndGetToken('cand3@test.com', 'candidate');
    const { visaStatus: _visaStatus, ...profileWithoutVisaStatus } = validProfile;
    const res = await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${token}`)
      .send(profileWithoutVisaStatus);
    expect(res.status).toBe(422);
  });
});

describe('GET /api/v1/profiles/me', () => {
  it("returns the candidate's own profile → 200", async () => {
    const token = await registerAndGetToken('cand4@test.com', 'candidate');
    await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${token}`)
      .send(validProfile);

    const res = await request(app)
      .get('/api/v1/profiles/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.visaStatus).toBe('WORK_VISA_OPEN');
  });

  it('returns 404 when the candidate has no profile yet', async () => {
    const token = await registerAndGetToken('cand5@test.com', 'candidate');
    const res = await request(app)
      .get('/api/v1/profiles/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  it('employer cannot access /me → 403', async () => {
    const token = await registerAndGetToken('emp2@test.com', 'employer');
    const res = await request(app)
      .get('/api/v1/profiles/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});

describe('GET /api/v1/profiles/:id', () => {
  it('employer can fetch a candidate profile by ID → 200', async () => {
    const candToken = await registerAndGetToken('cand6@test.com', 'candidate');
    const created = await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${candToken}`)
      .send(validProfile);
    const profileId = created.body.data._id as string;

    const empToken = await registerAndGetToken('emp3@test.com', 'employer');
    const res = await request(app)
      .get(`/api/v1/profiles/${profileId}`)
      .set('Authorization', `Bearer ${empToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data._id).toBe(profileId);
  });

  it('fetching a non-existent profile → 404', async () => {
    const empToken = await registerAndGetToken('emp4@test.com', 'employer');
    const fakeId = new mongoose.Types.ObjectId().toHexString();
    const res = await request(app)
      .get(`/api/v1/profiles/${fakeId}`)
      .set('Authorization', `Bearer ${empToken}`);
    expect(res.status).toBe(404);
  });

  it('candidate cannot fetch a profile by ID → 403', async () => {
    const candToken = await registerAndGetToken('cand7@test.com', 'candidate');
    const fakeId = new mongoose.Types.ObjectId().toHexString();
    const res = await request(app)
      .get(`/api/v1/profiles/${fakeId}`)
      .set('Authorization', `Bearer ${candToken}`);
    expect(res.status).toBe(403);
  });
});
