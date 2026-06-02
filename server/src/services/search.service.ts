import { IJob, Job } from '../models/Job';
import { VisaEligibility } from '../types/visa';

export interface SearchParams {
  keyword?: string;
  location?: string;
  visaFilter?: VisaEligibility[];
  experienceLevel?: string;
  remote?: boolean;
  salaryMin?: number;
  page: number;
  limit: number;
}

export interface SearchResult {
  jobs: IJob[];
  total: number;
  page: number;
  totalPages: number;
}

export async function searchJobs(params: SearchParams): Promise<SearchResult> {
  const filter: Record<string, unknown> = { status: 'active' };

  if (params.visaFilter?.length) {
    filter.visaEligibility = { $in: params.visaFilter };
  }
  if (params.location) {
    filter.location = { $regex: params.location, $options: 'i' };
  }
  if (params.keyword) {
    filter.$text = { $search: params.keyword };
  }
  if (params.remote === true) {
    filter.remote = true;
  }
  if (params.salaryMin !== undefined) {
    filter.salaryMax = { $gte: params.salaryMin };
  }
  if (params.experienceLevel) {
    filter.experienceLevel = params.experienceLevel;
  }

  const skip = (params.page - 1) * params.limit;

  const [jobs, total] = await Promise.all([
    Job.find(filter).sort({ createdAt: -1 }).skip(skip).limit(params.limit),
    Job.countDocuments(filter),
  ]);

  return {
    jobs,
    total,
    page: params.page,
    totalPages: Math.ceil(total / params.limit),
  };
}
