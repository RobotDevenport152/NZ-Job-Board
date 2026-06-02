import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Job } from '../models/Job';
import { User } from '../models/User';
import { VisaEligibility } from '../types/visa';

dotenv.config();

const LOCATIONS = ['Auckland', 'Wellington', 'Christchurch', 'Remote'];
const EXPERIENCE_LEVELS = ['graduate', 'junior', 'mid', 'senior'] as const;
const SKILLS_POOL = ['TypeScript', 'React', 'Node.js', 'Python', 'Java', 'SQL', 'Docker', 'AWS', 'Vue.js', 'Go'];

const JOB_TEMPLATES = [
  { title: 'Software Developer', company: 'Datacom' },
  { title: 'Frontend Engineer', company: 'Trade Me' },
  { title: 'Backend Developer', company: 'Xero' },
  { title: 'Full Stack Developer', company: 'Pushpay' },
  { title: 'DevOps Engineer', company: 'Spark Digital' },
  { title: 'Data Engineer', company: 'ANZ Bank' },
  { title: 'Cloud Architect', company: 'BNZ' },
  { title: 'QA Engineer', company: 'Fisher & Paykel Healthcare' },
  { title: 'Machine Learning Engineer', company: 'Weta Digital' },
  { title: 'Mobile Developer', company: 'Xero' },
];

// Distribution: ~10 NZ_CITIZEN_PR, ~15 WORK_VISA, ~10 SPONSORSHIP, ~15 OPEN
const VISA_DISTRIBUTION: VisaEligibility[] = [
  ...Array(10).fill(VisaEligibility.NZ_CITIZEN_PR),
  ...Array(15).fill(VisaEligibility.WORK_VISA),
  ...Array(10).fill(VisaEligibility.SPONSORSHIP),
  ...Array(15).fill(VisaEligibility.OPEN),
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

async function seed() {
  const uri = process.env.MONGODB_URI ?? 'mongodb://localhost:27017/nz-job-board';
  await mongoose.connect(uri);

  await User.deleteMany({ role: 'employer', email: /seed-/ });
  await Job.deleteMany({});

  const employers = await User.insertMany(
    Array.from({ length: 5 }, (_, i) => ({
      email: `seed-employer${i + 1}@example.com`,
      passwordHash: '$2b$10$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
      role: 'employer',
    }))
  );

  const shuffledVisa = shuffle(VISA_DISTRIBUTION);
  const jobs = shuffledVisa.map((visaEligibility, i) => {
    const template = JOB_TEMPLATES[i % JOB_TEMPLATES.length];
    const employer = employers[i % employers.length];
    const salaryMin = 60000 + Math.floor(Math.random() * 40000);
    const skills = shuffle(SKILLS_POOL).slice(0, 3);

    return {
      title: `${template.title} ${i + 1}`,
      description: `Exciting opportunity for a ${template.title.toLowerCase()} to join ${template.company}. You will work on challenging problems using modern technologies and have a real impact on our products.`,
      company: template.company,
      location: LOCATIONS[i % LOCATIONS.length],
      remote: i % 4 === 0,
      skills,
      experienceLevel: EXPERIENCE_LEVELS[i % EXPERIENCE_LEVELS.length],
      visaEligibility,
      employerId: employer._id,
      status: 'active',
      salaryMin,
      salaryMax: salaryMin + 20000,
    };
  });

  await Job.insertMany(jobs);

  const counts = await Job.aggregate([
    { $group: { _id: '$visaEligibility', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  console.log('Seed complete — job count by visaEligibility:');
  counts.forEach(({ _id, count }: { _id: string; count: number }) => {
    console.log(`  ${_id}: ${count}`);
  });

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
