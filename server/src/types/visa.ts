export enum VisaEligibility {
  NZ_CITIZEN_PR = 'NZ_CITIZEN_PR',
  WORK_VISA     = 'WORK_VISA',
  SPONSORSHIP   = 'SPONSORSHIP',
  OPEN          = 'OPEN',
}

export enum CandidateVisaStatus {
  CITIZEN                     = 'CITIZEN',
  PERMANENT_RESIDENT          = 'PERMANENT_RESIDENT',
  WORK_VISA_OPEN              = 'WORK_VISA_OPEN',
  WORK_VISA_EMPLOYER_SPECIFIC = 'WORK_VISA_EMPLOYER_SPECIFIC',
  STUDENT_VISA                = 'STUDENT_VISA',
  VISITOR_VISA                = 'VISITOR_VISA',
}

export interface EligibilityResult {
  eligible: boolean;
  reason: string | null;
}
