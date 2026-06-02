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
  await mongoose.connection.syncIndexes();
});

async function registerAndGetToken(email: string, role: 'employer' | 'candidate') {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password: 'password123', role });
  return res.body.data.token as string;
}

const validJob = {
  title: 'Junior Developer',
  description: 'Great opportunity for a junior developer to join our expanding team.',
  company: 'TechCo NZ',
  location: 'Wellington',
  remote: false,
  skills: ['JavaScript'],
  experienceLevel: 'junior',
  visaEligibility: 'WORK_VISA',
  salaryMin: 60000,
  salaryMax: 80000,
};

const citizenOnlyJob = {
  ...validJob,
  visaEligibility: 'NZ_CITIZEN_PR',
  title: 'Senior Developer NZ Only',
};

const compatibleProfile = {
  visaStatus: 'WORK_VISA_OPEN',
  visaExpiryDate: '2028-01-01',
  experienceYears: 1,
  skills: ['JavaScript'],
};

describe('POST /api/v1/applications', () => {
  it('unauthenticated request → 401', async () => {
    const res = await request(app)
      .post('/api/v1/applications')
      .send({ jobId: new mongoose.Types.ObjectId().toHexString() });
    expect(res.status).toBe(401);
  });

  it('employer cannot apply → 403', async () => {
    const employerToken = await registerAndGetToken('emp@test.com', 'employer');
    const jobRes = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${employerToken}`)
      .send(validJob);
    const jobId = jobRes.body.data._id as string;

    const res = await request(app)
      .post('/api/v1/applications')
      .set('Authorization', `Bearer ${employerToken}`)
      .send({ jobId });
    expect(res.status).toBe(403);
  });

  it('candidate with matching visa → 201', async () => {
    const employerToken = await registerAndGetToken('emp2@test.com', 'employer');
    const candidateToken = await registerAndGetToken('cand2@test.com', 'candidate');

    const jobRes = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${employerToken}`)
      .send(validJob);
    const jobId = jobRes.body.data._id as string;

    await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send(compatibleProfile);

    const res = await request(app)
      .post('/api/v1/applications')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send({ jobId });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.eligibilityCheckPassed).toBe(true);
  });

  it('candidate with mismatched visa → 403 with reason in body', async () => {
    const employerToken = await registerAndGetToken('emp3@test.com', 'employer');
    const candidateToken = await registerAndGetToken('cand3@test.com', 'candidate');

    const jobRes = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${employerToken}`)
      .send(citizenOnlyJob);
    const jobId = jobRes.body.data._id as string;

    await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send(compatibleProfile);

    const res = await request(app)
      .post('/api/v1/applications')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send({ jobId });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(typeof res.body.error).toBe('string');
    expect(res.body.error.length).toBeGreaterThan(0);
  });

  it('candidate without profile → 400', async () => {
    const employerToken = await registerAndGetToken('emp4@test.com', 'employer');
    const candidateToken = await registerAndGetToken('cand4@test.com', 'candidate');

    const jobRes = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${employerToken}`)
      .send(validJob);
    const jobId = jobRes.body.data._id as string;

    const res = await request(app)
      .post('/api/v1/applications')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send({ jobId });
    expect(res.status).toBe(400);
  });

  it('duplicate application → 409', async () => {
    const employerToken = await registerAndGetToken('emp5@test.com', 'employer');
    const candidateToken = await registerAndGetToken('cand5@test.com', 'candidate');

    const jobRes = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${employerToken}`)
      .send(validJob);
    const jobId = jobRes.body.data._id as string;

    await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send(compatibleProfile);

    await request(app)
      .post('/api/v1/applications')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send({ jobId });

    const res = await request(app)
      .post('/api/v1/applications')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send({ jobId });
    expect(res.status).toBe(409);
  });
});

describe('GET /api/v1/applications/mine', () => {
  it('candidate can list own applications → 200', async () => {
    const employerToken = await registerAndGetToken('emp6@test.com', 'employer');
    const candidateToken = await registerAndGetToken('cand6@test.com', 'candidate');

    const jobRes = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${employerToken}`)
      .send(validJob);
    const jobId = jobRes.body.data._id as string;

    await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send(compatibleProfile);

    await request(app)
      .post('/api/v1/applications')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send({ jobId });

    const res = await request(app)
      .get('/api/v1/applications/mine')
      .set('Authorization', `Bearer ${candidateToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data).toHaveLength(1);
  });

  it('employer cannot access /mine → 403', async () => {
    const employerToken = await registerAndGetToken('emp7@test.com', 'employer');
    const res = await request(app)
      .get('/api/v1/applications/mine')
      .set('Authorization', `Bearer ${employerToken}`);
    expect(res.status).toBe(403);
  });
});

describe('GET /api/v1/applications/job/:jobId', () => {
  it('employer can view applications for their job → 200', async () => {
    const employerToken = await registerAndGetToken('emp8@test.com', 'employer');
    const candidateToken = await registerAndGetToken('cand8@test.com', 'candidate');

    const jobRes = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${employerToken}`)
      .send(validJob);
    const jobId = jobRes.body.data._id as string;

    await request(app)
      .post('/api/v1/profiles')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send(compatibleProfile);

    await request(app)
      .post('/api/v1/applications')
      .set('Authorization', `Bearer ${candidateToken}`)
      .send({ jobId });

    const res = await request(app)
      .get(`/api/v1/applications/job/${jobId}`)
      .set('Authorization', `Bearer ${employerToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data).toHaveLength(1);
  });

  it('candidate cannot access /job/:jobId → 403', async () => {
    const candidateToken = await registerAndGetToken('cand9@test.com', 'candidate');
    const fakeId = new mongoose.Types.ObjectId().toHexString();
    const res = await request(app)
      .get(`/api/v1/applications/job/${fakeId}`)
      .set('Authorization', `Bearer ${candidateToken}`);
    expect(res.status).toBe(403);
  });

  it("employer cannot view applications for another employer's job → 403 (IDOR guard)", async () => {
    const owner = await registerAndGetToken('emp_owner@test.com', 'employer');
    const intruder = await registerAndGetToken('emp_intruder@test.com', 'employer');

    const jobRes = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${owner}`)
      .send(validJob);
    const jobId = jobRes.body.data._id as string;

    const res = await request(app)
      .get(`/api/v1/applications/job/${jobId}`)
      .set('Authorization', `Bearer ${intruder}`);
    expect(res.status).toBe(403);
  });
});
