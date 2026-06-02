import {
  CandidateVisaStatus,
  EligibilityResult,
  VisaEligibility,
} from '../types/visa';

const ELIGIBLE_STATUSES: Record<VisaEligibility, CandidateVisaStatus[]> = {
  [VisaEligibility.NZ_CITIZEN_PR]: [
    CandidateVisaStatus.CITIZEN,
    CandidateVisaStatus.PERMANENT_RESIDENT,
  ],
  [VisaEligibility.WORK_VISA]: [
    CandidateVisaStatus.CITIZEN,
    CandidateVisaStatus.PERMANENT_RESIDENT,
    CandidateVisaStatus.WORK_VISA_OPEN,
  ],
  [VisaEligibility.SPONSORSHIP]: [
    CandidateVisaStatus.CITIZEN,
    CandidateVisaStatus.PERMANENT_RESIDENT,
    CandidateVisaStatus.WORK_VISA_OPEN,
    CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC,
  ],
  [VisaEligibility.OPEN]: [
    CandidateVisaStatus.CITIZEN,
    CandidateVisaStatus.PERMANENT_RESIDENT,
    CandidateVisaStatus.WORK_VISA_OPEN,
    CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC,
    CandidateVisaStatus.STUDENT_VISA,
    CandidateVisaStatus.VISITOR_VISA,
  ],
};

const JOB_REQUIREMENT_LABELS: Record<VisaEligibility, string> = {
  [VisaEligibility.NZ_CITIZEN_PR]: 'NZ Citizenship or Permanent Residency',
  [VisaEligibility.WORK_VISA]:     'a valid NZ work visa',
  [VisaEligibility.SPONSORSHIP]:   'employer-sponsored AEWV eligibility',
  [VisaEligibility.OPEN]:          'no visa restriction',
};

const CANDIDATE_STATUS_LABELS: Record<CandidateVisaStatus, string> = {
  [CandidateVisaStatus.CITIZEN]:                     'NZ Citizen',
  [CandidateVisaStatus.PERMANENT_RESIDENT]:          'Permanent Resident',
  [CandidateVisaStatus.WORK_VISA_OPEN]:              'Work Visa (Open)',
  [CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC]: 'Work Visa (Employer-Specific)',
  [CandidateVisaStatus.STUDENT_VISA]:                'Student Visa',
  [CandidateVisaStatus.VISITOR_VISA]:                'Visitor Visa',
};

const CANDIDATE_COMPATIBLE_JOBS: Record<CandidateVisaStatus, VisaEligibility[]> = {
  [CandidateVisaStatus.CITIZEN]:                     [VisaEligibility.NZ_CITIZEN_PR, VisaEligibility.WORK_VISA, VisaEligibility.SPONSORSHIP, VisaEligibility.OPEN],
  [CandidateVisaStatus.PERMANENT_RESIDENT]:          [VisaEligibility.NZ_CITIZEN_PR, VisaEligibility.WORK_VISA, VisaEligibility.SPONSORSHIP, VisaEligibility.OPEN],
  [CandidateVisaStatus.WORK_VISA_OPEN]:              [VisaEligibility.WORK_VISA, VisaEligibility.SPONSORSHIP, VisaEligibility.OPEN],
  [CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC]: [VisaEligibility.SPONSORSHIP, VisaEligibility.OPEN],
  [CandidateVisaStatus.STUDENT_VISA]:                [VisaEligibility.OPEN],
  [CandidateVisaStatus.VISITOR_VISA]:                [VisaEligibility.OPEN],
};

export function getCompatibleVisaRequirements(status: CandidateVisaStatus): VisaEligibility[] {
  return CANDIDATE_COMPATIBLE_JOBS[status];
}

export function checkEligibility(
  jobRequirement: VisaEligibility,
  candidateStatus: CandidateVisaStatus
): EligibilityResult {
  const eligible = ELIGIBLE_STATUSES[jobRequirement].includes(candidateStatus);

  if (eligible) {
    return { eligible: true, reason: null };
  }

  const requirementLabel = JOB_REQUIREMENT_LABELS[jobRequirement];
  const statusLabel = CANDIDATE_STATUS_LABELS[candidateStatus];

  return {
    eligible: false,
    reason: `This role requires ${requirementLabel}. Your current visa status (${statusLabel}) does not meet this requirement.`,
  };
}
