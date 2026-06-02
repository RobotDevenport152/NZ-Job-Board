import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { Types } from 'mongoose';
import { Job } from '../models/Job';
import { User } from '../models/User';
import { VisaEligibility } from '../types/visa';
import { searchJobs } from './search.service';

let mongod: MongoMemoryServer;
let employerId: Types.ObjectId;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());

  const employer = await User.create({
    email: 'emp@search.test',
    passwordHash: '$2b$10$hashedpassword',
    role: 'employer',
  });
  employerId = employer._id as unknown as Types.ObjectId;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

afterEach(async () => {
  await Job.deleteMany({});
});

function makeJob(overrides: Partial<{
  title: string;
  company: string;
  description: string;
  location: string;
  visaEligibility: VisaEligibility;
  remote: boolean;
  salaryMax: number;
  experienceLevel: string;
  status: string;
}> = {}) {
  return {
    title: 'Software Developer',
    description: 'A great role for a passionate developer to work on modern web applications.',
    company: 'Acme Corp',
    location: 'Auckland',
    remote: false,
    skills: ['TypeScript'],
    experienceLevel: 'junior',
    visaEligibility: VisaEligibility.OPEN,
    employerId,
    status: 'active',
    salaryMin: 60000,
    salaryMax: 90000,
    ...overrides,
  };
}

describe('searchJobs', () => {
  it('returns only active jobs — closed jobs are excluded', async () => {
    await Job.insertMany([
      makeJob({ status: 'active' }),
      makeJob({ status: 'closed' }),
    ]);

    const result = await searchJobs({ page: 1, limit: 20 });
    expect(result.total).toBe(1);
    expect(result.jobs).toHaveLength(1);
  });

  it('filters by visa eligibility correctly', async () => {
    await Job.insertMany([
      makeJob({ visaEligibility: VisaEligibility.OPEN }),
      makeJob({ visaEligibility: VisaEligibility.WORK_VISA }),
      makeJob({ visaEligibility: VisaEligibility.NZ_CITIZEN_PR }),
    ]);

    const result = await searchJobs({
      visaFilter: [VisaEligibility.OPEN, VisaEligibility.WORK_VISA],
      page: 1,
      limit: 20,
    });

    expect(result.total).toBe(2);
    result.jobs.forEach((j) => {
      expect([VisaEligibility.OPEN, VisaEligibility.WORK_VISA]).toContain(j.visaEligibility);
    });
  });

  it('location filter is case-insensitive', async () => {
    await Job.insertMany([
      makeJob({ location: 'Auckland' }),
      makeJob({ location: 'Wellington' }),
    ]);

    const result = await searchJobs({ location: 'auckland', page: 1, limit: 20 });
    expect(result.total).toBe(1);
    expect(result.jobs[0].location).toBe('Auckland');
  });

  it('returns empty array (not error) when no results match', async () => {
    await Job.insertMany([makeJob({ location: 'Auckland' })]);

    const result = await searchJobs({ location: 'Dunedin', page: 1, limit: 20 });
    expect(result.total).toBe(0);
    expect(result.jobs).toHaveLength(0);
  });

  it('pagination works: page 2 returns different results', async () => {
    await Job.insertMany([
      makeJob({ title: 'Job Alpha' }),
      makeJob({ title: 'Job Beta' }),
      makeJob({ title: 'Job Gamma' }),
    ]);

    const page1 = await searchJobs({ page: 1, limit: 2 });
    const page2 = await searchJobs({ page: 2, limit: 2 });

    expect(page1.jobs).toHaveLength(2);
    expect(page2.jobs).toHaveLength(1);
    expect(page1.totalPages).toBe(2);

    const page1Ids = page1.jobs.map((j) => String(j._id));
    const page2Ids = page2.jobs.map((j) => String(j._id));
    expect(page1Ids).not.toEqual(expect.arrayContaining(page2Ids));
  });

  it('filters by remote correctly', async () => {
    await Job.insertMany([
      makeJob({ remote: true }),
      makeJob({ remote: false }),
    ]);

    const result = await searchJobs({ remote: true, page: 1, limit: 20 });
    expect(result.total).toBe(1);
    expect(result.jobs[0].remote).toBe(true);
  });

  it('filters by salaryMin: only returns jobs where salaryMax >= salaryMin', async () => {
    await Job.insertMany([
      makeJob({ salaryMax: 100000 }),
      makeJob({ salaryMax: 50000 }),
    ]);

    const result = await searchJobs({ salaryMin: 80000, page: 1, limit: 20 });
    expect(result.total).toBe(1);
    expect(result.jobs[0].salaryMax).toBe(100000);
  });
});
