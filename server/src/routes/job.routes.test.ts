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

const validJob = {
  title: 'Graduate Software Developer',
  description: 'We are looking for a passionate graduate developer to join our team and work on modern web applications.',
  company: 'Datacom',
  location: 'Auckland',
  remote: true,
  skills: ['React', 'Node.js'],
  experienceLevel: 'graduate',
  visaEligibility: 'WORK_VISA',
  salaryMin: 65000,
  salaryMax: 80000,
};

async function registerAndGetToken(email: string, role: 'employer' | 'candidate') {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password: 'password123', role });
  return res.body.data.token as string;
}

describe('POST /api/v1/jobs', () => {
  it('employer can create a job → 201', async () => {
    const token = await registerAndGetToken('emp@test.com', 'employer');
    const res = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${token}`)
      .send(validJob);
    expect(res.status).toBe(201);
    expect(res.body.data.visaEligibility).toBe('WORK_VISA');
    expect(res.body.data.title).toBe(validJob.title);
  });

  it('employer gets 422 for missing visaEligibility', async () => {
    const token = await registerAndGetToken('emp2@test.com', 'employer');
    const { visaEligibility: _visaEligibility, ...jobWithoutVisa } = validJob;
    const res = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${token}`)
      .send(jobWithoutVisa);
    expect(res.status).toBe(422);
  });

  it('candidate cannot create a job → 403', async () => {
    const token = await registerAndGetToken('cand@test.com', 'candidate');
    const res = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${token}`)
      .send(validJob);
    expect(res.status).toBe(403);
  });

  it('unauthenticated request cannot create a job → 401', async () => {
    const res = await request(app).post('/api/v1/jobs').send(validJob);
    expect(res.status).toBe(401);
  });
});

describe('GET /api/v1/jobs/:id', () => {
  it('public can fetch a job by ID → 200', async () => {
    const token = await registerAndGetToken('emp3@test.com', 'employer');
    const created = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${token}`)
      .send(validJob);
    const jobId = created.body.data._id as string;

    const res = await request(app).get(`/api/v1/jobs/${jobId}`);
    expect(res.status).toBe(200);
    expect(res.body.data._id).toBe(jobId);
  });

  it('fetching a non-existent job → 404', async () => {
    const fakeId = new mongoose.Types.ObjectId().toHexString();
    const res = await request(app).get(`/api/v1/jobs/${fakeId}`);
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/v1/jobs/:id', () => {
  it('employer can update their own job → 200', async () => {
    const token = await registerAndGetToken('emp4@test.com', 'employer');
    const created = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${token}`)
      .send(validJob);
    const jobId = created.body.data._id as string;

    const res = await request(app)
      .put(`/api/v1/jobs/${jobId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated Title Here' });
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Updated Title Here');
  });

  it("employer cannot update another employer's job → 403", async () => {
    const token1 = await registerAndGetToken('emp5@test.com', 'employer');
    const token2 = await registerAndGetToken('emp6@test.com', 'employer');

    const created = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${token1}`)
      .send(validJob);
    const jobId = created.body.data._id as string;

    const res = await request(app)
      .put(`/api/v1/jobs/${jobId}`)
      .set('Authorization', `Bearer ${token2}`)
      .send({ title: 'Hijacked Title' });
    expect(res.status).toBe(403);
  });

  it('updating non-existent job → 404', async () => {
    const token = await registerAndGetToken('emp7@test.com', 'employer');
    const fakeId = new mongoose.Types.ObjectId().toHexString();
    const res = await request(app)
      .put(`/api/v1/jobs/${fakeId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Some Title Update Here' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/v1/jobs/:id', () => {
  it('employer can soft-delete their own job → 200 with status closed', async () => {
    const token = await registerAndGetToken('emp8@test.com', 'employer');
    const created = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${token}`)
      .send(validJob);
    const jobId = created.body.data._id as string;

    const res = await request(app)
      .delete(`/api/v1/jobs/${jobId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('closed');
  });

  it("employer cannot delete another employer's job → 403", async () => {
    const token1 = await registerAndGetToken('emp9@test.com', 'employer');
    const token2 = await registerAndGetToken('emp10@test.com', 'employer');

    const created = await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${token1}`)
      .send(validJob);
    const jobId = created.body.data._id as string;

    const res = await request(app)
      .delete(`/api/v1/jobs/${jobId}`)
      .set('Authorization', `Bearer ${token2}`);
    expect(res.status).toBe(403);
  });

  it('deleting non-existent job → 404', async () => {
    const token = await registerAndGetToken('emp11@test.com', 'employer');
    const fakeId = new mongoose.Types.ObjectId().toHexString();
    const res = await request(app)
      .delete(`/api/v1/jobs/${fakeId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});

describe('GET /api/v1/jobs/mine', () => {
  it("returns employer's own jobs → 200", async () => {
    const token = await registerAndGetToken('emp12@test.com', 'employer');
    await request(app)
      .post('/api/v1/jobs')
      .set('Authorization', `Bearer ${token}`)
      .send(validJob);

    const res = await request(app)
      .get('/api/v1/jobs/mine')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data).toHaveLength(1);
  });

  it('candidate cannot access /mine → 403', async () => {
    const token = await registerAndGetToken('cand2@test.com', 'candidate');
    const res = await request(app)
      .get('/api/v1/jobs/mine')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});
