import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose, { Types } from 'mongoose';
import { Application } from '../models/Application';
import { CandidateProfile } from '../models/CandidateProfile';
import { Job } from '../models/Job';
import { User } from '../models/User';
import { CandidateVisaStatus, VisaEligibility } from '../types/visa';
import { EligibilityError, submitApplication } from './application.service';

process.env.JWT_SECRET = 'test_secret';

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

async function createEmployerAndJob(visaEligibility: VisaEligibility) {
  const employer = await User.create({
    email: `emp_${Date.now()}@test.com`,
    passwordHash: '$2b$10$hashedpassword',
    role: 'employer',
  });
  const job = await Job.create({
    title: 'Software Developer',
    description: 'A great role for a software developer with modern tech stack.',
    company: 'Acme Corp',
    location: 'Auckland',
    remote: false,
    skills: ['TypeScript'],
    experienceLevel: 'junior',
    visaEligibility,
    employerId: employer._id,
    status: 'active',
  });
  return { employer, job };
}

async function createCandidateAndProfile(visaStatus: CandidateVisaStatus) {
  const candidate = await User.create({
    email: `cand_${Date.now()}@test.com`,
    passwordHash: '$2b$10$hashedpassword',
    role: 'candidate',
  });
  const profile = await CandidateProfile.create({
    userId: candidate._id,
    visaStatus,
    experienceYears: 1,
    skills: ['TypeScript'],
  });
  return { candidate, profile };
}

describe('submitApplication — eligibility gate', () => {
  it('allows application when candidate visa matches job requirement', async () => {
    const { job } = await createEmployerAndJob(VisaEligibility.WORK_VISA);
    const { candidate } = await createCandidateAndProfile(CandidateVisaStatus.WORK_VISA_OPEN);

    const application = await submitApplication(String(job._id), String(candidate._id));
    expect(application).toBeTruthy();
    expect(application.eligibilityCheckPassed).toBe(true);
  });

  it('blocks application when visa is insufficient — returns EligibilityError', async () => {
    const { job } = await createEmployerAndJob(VisaEligibility.NZ_CITIZEN_PR);
    const { candidate } = await createCandidateAndProfile(CandidateVisaStatus.WORK_VISA_OPEN);

    await expect(submitApplication(String(job._id), String(candidate._id)))
      .rejects
      .toThrow(EligibilityError);
  });

  it('stores eligibilityCheckPassed: true on successful application', async () => {
    const { job } = await createEmployerAndJob(VisaEligibility.OPEN);
    const { candidate } = await createCandidateAndProfile(CandidateVisaStatus.STUDENT_VISA);

    const application = await submitApplication(String(job._id), String(candidate._id));
    expect(application.eligibilityCheckPassed).toBe(true);

    const stored = await Application.findById(application._id);
    expect(stored?.eligibilityCheckPassed).toBe(true);
  });

  it('does NOT create Application document when eligibility fails', async () => {
    const { job } = await createEmployerAndJob(VisaEligibility.NZ_CITIZEN_PR);
    const { candidate } = await createCandidateAndProfile(CandidateVisaStatus.VISITOR_VISA);

    const countBefore = await Application.countDocuments();
    await submitApplication(String(job._id), String(candidate._id)).catch(() => undefined);
    const countAfter = await Application.countDocuments();

    expect(countAfter).toBe(countBefore);
  });

  it('returns 409 error on duplicate application', async () => {
    const { job } = await createEmployerAndJob(VisaEligibility.OPEN);
    const { candidate } = await createCandidateAndProfile(CandidateVisaStatus.WORK_VISA_OPEN);

    await submitApplication(String(job._id), String(candidate._id));
    const err = await submitApplication(String(job._id), String(candidate._id)).catch((e) => e);
    expect((err as { code?: string }).code).toBe('DUPLICATE_APPLICATION');
  });

  it('returns NOT_FOUND error when job does not exist', async () => {
    const { candidate } = await createCandidateAndProfile(CandidateVisaStatus.CITIZEN);
    const fakeJobId = new Types.ObjectId().toHexString();

    const err = await submitApplication(fakeJobId, String(candidate._id)).catch((e) => e);
    expect((err as { code?: string }).code).toBe('NOT_FOUND');
  });

  it('returns NOT_FOUND error when job is closed', async () => {
    const { job } = await createEmployerAndJob(VisaEligibility.OPEN);
    await Job.findByIdAndUpdate(job._id, { status: 'closed' });
    const { candidate } = await createCandidateAndProfile(CandidateVisaStatus.CITIZEN);

    const err = await submitApplication(String(job._id), String(candidate._id)).catch((e) => e);
    expect((err as { code?: string }).code).toBe('NOT_FOUND');
  });

  it('returns NO_PROFILE error when candidate has no profile', async () => {
    const { job } = await createEmployerAndJob(VisaEligibility.OPEN);
    const candidate = await User.create({
      email: 'noprofile@test.com',
      passwordHash: '$2b$10$hashedpassword',
      role: 'candidate',
    });

    const err = await submitApplication(String(job._id), String(candidate._id)).catch((e) => e);
    expect((err as { code?: string }).code).toBe('NO_PROFILE');
  });
});
