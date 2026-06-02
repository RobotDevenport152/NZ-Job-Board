import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { getCompatibleVisaRequirements } from '../services/eligibility.service';
import { getProfileByUserId } from '../services/profile.service';
import { SearchParams, searchJobs } from '../services/search.service';
import { VisaEligibility } from '../types/visa';

const SearchQuerySchema = z.object({
  keyword:         z.string().optional(),
  location:        z.string().optional(),
  visaFilter:      z.enum([
    VisaEligibility.NZ_CITIZEN_PR,
    VisaEligibility.WORK_VISA,
    VisaEligibility.SPONSORSHIP,
    VisaEligibility.OPEN,
  ]).optional(),
  showAll:         z.string().optional().transform((v) => v === 'true'),
  experienceLevel: z.enum(['graduate', 'junior', 'mid', 'senior']).optional(),
  remote:          z.string().optional().transform((v) => v === 'true' ? true : undefined),
  salaryMin:       z.coerce.number().positive().optional(),
  page:            z.coerce.number().int().min(1).default(1),
  limit:           z.coerce.number().int().min(1).max(50).default(20),
});

export const searchController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = SearchQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(422).json({ success: false, error: 'Invalid query parameters', details: parsed.error.flatten().fieldErrors });
      return;
    }

    const query = parsed.data;
    let visaFilter: VisaEligibility[] | undefined;
    let visaFilterApplied = false;

    if (req.user?.role === 'candidate' && !query.showAll) {
      const profile = await getProfileByUserId(req.user.userId);
      if (profile) {
        visaFilter = query.visaFilter
          ? [query.visaFilter]
          : getCompatibleVisaRequirements(profile.visaStatus);
        visaFilterApplied = true;
      }
    } else if (query.visaFilter) {
      visaFilter = [query.visaFilter];
      visaFilterApplied = true;
    }

    const params: SearchParams = {
      keyword:         query.keyword,
      location:        query.location,
      visaFilter,
      experienceLevel: query.experienceLevel,
      remote:          query.remote,
      salaryMin:       query.salaryMin,
      page:            query.page,
      limit:           query.limit,
    };

    const result = await searchJobs(params);

    res.status(200).json({
      success: true,
      data: { ...result, visaFilterApplied },
    });
  } catch (err) {
    next(err);
  }
};
