import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../index';
import { VisaEligibility } from '../types/visa';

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

async function registerAndGetToken(email: string, role: 'employer' | 'candidate'): Promise<string> {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password: 'password123', role });
  return res.body.data.token as string;
}

const baseJob = {
  title: 'Software Developer',
  description: 'A great role for a software developer to join our growing team.',
  company: 'Acme Corp',
  location: 'Auckland',
  remote: false,
  skills: ['TypeScript'],
  experienceLevel: 'junior',
  salaryMin: 60000,
  salaryMax: 90000,
};

describe('GET /api/v1/jobs/search', () => {
  it('public (unauthenticated) search returns 200 with visaFilterApplied: false', async () => {
    const res = await request(app).get('/api/v1/jobs/search');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.visaFilterApplied).toBe(false);
    expect(Array.isArray(res.body.data.jobs)).toBe(true);
  });

  it('employer search returns 200 with visaFilterApplied: false', async () => {
    const token = await registerAndGetToken('emp@search.test', 'employer');
    const res = await request(app)
      .get('/api/v1/jobs/search')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.visaFilterApplied).toBe(false);
  });

  it('candidate with profile gets visaFilterApplied: true and auto-filtered results', async () => {
    const empToken = await registerAndGetToken('emp2@search.test', 'employer');
    const candToken = await registerAndGetToken('cand@search.test', 'candidate');

    await request(app).post('/api/v1/jobs').set('Authorization', `Bearer ${empToken}`)
      .send({ ...baseJob, visaEligibility: VisaEligibility.WORK_VISA });
    await request(app).post('/api/v1/jobs').set('Authorization', `Bearer ${empToken}`)
      .send({ ...baseJob, visaEligibility: VisaEligibility.NZ_CITIZEN_PR });

    await request(app).post('/api/v1/profiles').set('Authorization', `Bearer ${candToken}`)
      .send({ visaStatus: 'WORK_VISA_OPEN', experienceYears: 1, skills: [] });

    const res = await request(app)
      .get('/api/v1/jobs/search')
      .set('Authorization', `Bearer ${candToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.visaFilterApplied).toBe(true);
    const visaTypes = res.body.data.jobs.map((j: { visaEligibility: string }) => j.visaEligibility);
    expect(visaTypes).not.toContain(VisaEligibility.NZ_CITIZEN_PR);
  });

  it('candidate with showAll=true disables auto-filter', async () => {
    const empToken = await registerAndGetToken('emp3@search.test', 'employer');
    const candToken = await registerAndGetToken('cand3@search.test', 'candidate');

    await request(app).post('/api/v1/jobs').set('Authorization', `Bearer ${empToken}`)
      .send({ ...baseJob, visaEligibility: VisaEligibility.NZ_CITIZEN_PR });

    await request(app).post('/api/v1/profiles').set('Authorization', `Bearer ${candToken}`)
      .send({ visaStatus: 'WORK_VISA_OPEN', experienceYears: 1, skills: [] });

    const res = await request(app)
      .get('/api/v1/jobs/search?showAll=true')
      .set('Authorization', `Bearer ${candToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.visaFilterApplied).toBe(false);
    const visaTypes = res.body.data.jobs.map((j: { visaEligibility: string }) => j.visaEligibility);
    expect(visaTypes).toContain(VisaEligibility.NZ_CITIZEN_PR);
  });

  it('explicit visaFilter param overrides for public user', async () => {
    const empToken = await registerAndGetToken('emp4@search.test', 'employer');
    await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ ...baseJob, visaEligibility: VisaEligibility.OPEN });
    await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ ...baseJob, visaEligibility: VisaEligibility.NZ_CITIZEN_PR });

    const res = await request(app).get(`/api/v1/jobs/search?visaFilter=${VisaEligibility.OPEN}`);
    expect(res.status).toBe(200);
    const visaTypes = res.body.data.jobs.map((j: { visaEligibility: string }) => j.visaEligibility);
    expect(visaTypes).not.toContain(VisaEligibility.NZ_CITIZEN_PR);
    expect(visaTypes).toContain(VisaEligibility.OPEN);
  });

  it('location filter works case-insensitively', async () => {
    const token = await registerAndGetToken('emp5@search.test', 'employer');
    await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...baseJob, visaEligibility: VisaEligibility.OPEN, location: 'Wellington' });

    const res = await request(app).get('/api/v1/jobs/search?location=wellington');
    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(1);
  });

  it('pagination returns correct page and totalPages', async () => {
    const token = await registerAndGetToken('emp6@search.test', 'employer');
    for (let i = 0; i < 3; i++) {
      await request(app)
        .post('/api/v1/jobs')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...baseJob, visaEligibility: VisaEligibility.OPEN, title: `Job ${i}` });
    }

    const res = await request(app).get('/api/v1/jobs/search?page=1&limit=2');
    expect(res.status).toBe(200);
    expect(res.body.data.jobs).toHaveLength(2);
    expect(res.body.data.totalPages).toBe(2);
    expect(res.body.data.page).toBe(1);
  });

  it('invalid query param returns 422', async () => {
    const res = await request(app).get('/api/v1/jobs/search?visaFilter=INVALID_VISA');
    expect(res.status).toBe(422);
  });

  it('candidate without profile still returns results with visaFilterApplied: false', async () => {
    const token = await registerAndGetToken('cand-noprofile@search.test', 'candidate');
    const res = await request(app)
      .get('/api/v1/jobs/search')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.visaFilterApplied).toBe(false);
  });
});
