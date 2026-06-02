import { checkEligibility, getCompatibleVisaRequirements } from './eligibility.service';
import { CandidateVisaStatus, VisaEligibility } from '../types/visa';

// ─── NZ_CITIZEN_PR jobs ───────────────────────────────────────────────────────
describe('checkEligibility — NZ_CITIZEN_PR jobs', () => {
  it('CITIZEN can apply', () => {
    const r = checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.CITIZEN);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('PERMANENT_RESIDENT can apply', () => {
    const r = checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.PERMANENT_RESIDENT);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('WORK_VISA_OPEN cannot apply', () => {
    const r = checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.WORK_VISA_OPEN);
    expect(r.eligible).toBe(false);
    expect(r.reason).toMatch(/NZ Citizenship or Permanent Residency/);
  });

  it('WORK_VISA_EMPLOYER_SPECIFIC cannot apply', () => {
    const r = checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC);
    expect(r.eligible).toBe(false);
    expect(r.reason).toMatch(/NZ Citizenship or Permanent Residency/);
  });

  it('STUDENT_VISA cannot apply', () => {
    const r = checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.STUDENT_VISA);
    expect(r.eligible).toBe(false);
    expect(r.reason).toMatch(/NZ Citizenship or Permanent Residency/);
  });

  it('VISITOR_VISA cannot apply', () => {
    const r = checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.VISITOR_VISA);
    expect(r.eligible).toBe(false);
    expect(r.reason).toMatch(/NZ Citizenship or Permanent Residency/);
  });
});

// ─── WORK_VISA jobs ───────────────────────────────────────────────────────────
describe('checkEligibility — WORK_VISA jobs', () => {
  it('CITIZEN can apply', () => {
    const r = checkEligibility(VisaEligibility.WORK_VISA, CandidateVisaStatus.CITIZEN);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('PERMANENT_RESIDENT can apply', () => {
    const r = checkEligibility(VisaEligibility.WORK_VISA, CandidateVisaStatus.PERMANENT_RESIDENT);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('WORK_VISA_OPEN can apply', () => {
    const r = checkEligibility(VisaEligibility.WORK_VISA, CandidateVisaStatus.WORK_VISA_OPEN);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('WORK_VISA_EMPLOYER_SPECIFIC cannot apply', () => {
    const r = checkEligibility(VisaEligibility.WORK_VISA, CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC);
    expect(r.eligible).toBe(false);
    expect(r.reason).toMatch(/valid NZ work visa/);
  });

  it('STUDENT_VISA cannot apply', () => {
    const r = checkEligibility(VisaEligibility.WORK_VISA, CandidateVisaStatus.STUDENT_VISA);
    expect(r.eligible).toBe(false);
    expect(r.reason).toMatch(/valid NZ work visa/);
  });

  it('VISITOR_VISA cannot apply', () => {
    const r = checkEligibility(VisaEligibility.WORK_VISA, CandidateVisaStatus.VISITOR_VISA);
    expect(r.eligible).toBe(false);
    expect(r.reason).toMatch(/valid NZ work visa/);
  });
});

// ─── SPONSORSHIP jobs ─────────────────────────────────────────────────────────
describe('checkEligibility — SPONSORSHIP jobs', () => {
  it('CITIZEN can apply', () => {
    const r = checkEligibility(VisaEligibility.SPONSORSHIP, CandidateVisaStatus.CITIZEN);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('PERMANENT_RESIDENT can apply', () => {
    const r = checkEligibility(VisaEligibility.SPONSORSHIP, CandidateVisaStatus.PERMANENT_RESIDENT);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('WORK_VISA_OPEN can apply', () => {
    const r = checkEligibility(VisaEligibility.SPONSORSHIP, CandidateVisaStatus.WORK_VISA_OPEN);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('WORK_VISA_EMPLOYER_SPECIFIC can apply', () => {
    const r = checkEligibility(VisaEligibility.SPONSORSHIP, CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('STUDENT_VISA cannot apply', () => {
    const r = checkEligibility(VisaEligibility.SPONSORSHIP, CandidateVisaStatus.STUDENT_VISA);
    expect(r.eligible).toBe(false);
    expect(r.reason).toMatch(/AEWV/);
  });

  it('VISITOR_VISA cannot apply', () => {
    const r = checkEligibility(VisaEligibility.SPONSORSHIP, CandidateVisaStatus.VISITOR_VISA);
    expect(r.eligible).toBe(false);
    expect(r.reason).toMatch(/AEWV/);
  });
});

// ─── OPEN jobs ────────────────────────────────────────────────────────────────
describe('checkEligibility — OPEN jobs', () => {
  it('CITIZEN can apply', () => {
    const r = checkEligibility(VisaEligibility.OPEN, CandidateVisaStatus.CITIZEN);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('PERMANENT_RESIDENT can apply', () => {
    const r = checkEligibility(VisaEligibility.OPEN, CandidateVisaStatus.PERMANENT_RESIDENT);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('WORK_VISA_OPEN can apply', () => {
    const r = checkEligibility(VisaEligibility.OPEN, CandidateVisaStatus.WORK_VISA_OPEN);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('WORK_VISA_EMPLOYER_SPECIFIC can apply', () => {
    const r = checkEligibility(VisaEligibility.OPEN, CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('STUDENT_VISA can apply', () => {
    const r = checkEligibility(VisaEligibility.OPEN, CandidateVisaStatus.STUDENT_VISA);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });

  it('VISITOR_VISA can apply', () => {
    const r = checkEligibility(VisaEligibility.OPEN, CandidateVisaStatus.VISITOR_VISA);
    expect(r.eligible).toBe(true);
    expect(r.reason).toBeNull();
  });
});

// ─── Reason string spot checks ────────────────────────────────────────────────
describe('checkEligibility — reason string format', () => {
  it('includes candidate status label in reason', () => {
    const r = checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.STUDENT_VISA);
    expect(r.reason).toMatch(/Student Visa/);
  });

  it('includes job requirement label in reason', () => {
    const r = checkEligibility(VisaEligibility.WORK_VISA, CandidateVisaStatus.VISITOR_VISA);
    expect(r.reason).toMatch(/valid NZ work visa/);
  });

  it('SPONSORSHIP ineligible reason mentions AEWV', () => {
    const r = checkEligibility(VisaEligibility.SPONSORSHIP, CandidateVisaStatus.VISITOR_VISA);
    expect(r.reason).toMatch(/AEWV/);
    expect(r.reason).toMatch(/Visitor Visa/);
  });

  it('NZ_CITIZEN_PR ineligible reason mentions Employer-Specific status', () => {
    const r = checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC);
    expect(r.reason).toMatch(/Employer-Specific/);
  });

  it('reason is null for every eligible combination', () => {
    expect(checkEligibility(VisaEligibility.OPEN, CandidateVisaStatus.VISITOR_VISA).reason).toBeNull();
    expect(checkEligibility(VisaEligibility.SPONSORSHIP, CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC).reason).toBeNull();
    expect(checkEligibility(VisaEligibility.WORK_VISA, CandidateVisaStatus.WORK_VISA_OPEN).reason).toBeNull();
    expect(checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.PERMANENT_RESIDENT).reason).toBeNull();
  });

  it('reason is non-null for every ineligible combination', () => {
    expect(checkEligibility(VisaEligibility.NZ_CITIZEN_PR, CandidateVisaStatus.WORK_VISA_OPEN).reason).not.toBeNull();
    expect(checkEligibility(VisaEligibility.WORK_VISA, CandidateVisaStatus.STUDENT_VISA).reason).not.toBeNull();
    expect(checkEligibility(VisaEligibility.SPONSORSHIP, CandidateVisaStatus.STUDENT_VISA).reason).not.toBeNull();
  });
});

// ─── getCompatibleVisaRequirements ───────────────────────────────────────────
describe('getCompatibleVisaRequirements', () => {
  it('CITIZEN returns all 4 visa types', () => {
    const result = getCompatibleVisaRequirements(CandidateVisaStatus.CITIZEN);
    expect(result).toHaveLength(4);
    expect(result).toContain(VisaEligibility.NZ_CITIZEN_PR);
    expect(result).toContain(VisaEligibility.WORK_VISA);
    expect(result).toContain(VisaEligibility.SPONSORSHIP);
    expect(result).toContain(VisaEligibility.OPEN);
  });

  it('PERMANENT_RESIDENT returns all 4 visa types', () => {
    const result = getCompatibleVisaRequirements(CandidateVisaStatus.PERMANENT_RESIDENT);
    expect(result).toHaveLength(4);
    expect(result).toContain(VisaEligibility.NZ_CITIZEN_PR);
  });

  it('WORK_VISA_OPEN returns [WORK_VISA, SPONSORSHIP, OPEN]', () => {
    const result = getCompatibleVisaRequirements(CandidateVisaStatus.WORK_VISA_OPEN);
    expect(result).toHaveLength(3);
    expect(result).toContain(VisaEligibility.WORK_VISA);
    expect(result).toContain(VisaEligibility.SPONSORSHIP);
    expect(result).toContain(VisaEligibility.OPEN);
    expect(result).not.toContain(VisaEligibility.NZ_CITIZEN_PR);
  });

  it('WORK_VISA_EMPLOYER_SPECIFIC returns [SPONSORSHIP, OPEN]', () => {
    const result = getCompatibleVisaRequirements(CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC);
    expect(result).toHaveLength(2);
    expect(result).toContain(VisaEligibility.SPONSORSHIP);
    expect(result).toContain(VisaEligibility.OPEN);
  });

  it('STUDENT_VISA returns [OPEN] only', () => {
    const result = getCompatibleVisaRequirements(CandidateVisaStatus.STUDENT_VISA);
    expect(result).toHaveLength(1);
    expect(result).toContain(VisaEligibility.OPEN);
  });

  it('VISITOR_VISA returns [OPEN] only', () => {
    const result = getCompatibleVisaRequirements(CandidateVisaStatus.VISITOR_VISA);
    expect(result).toHaveLength(1);
    expect(result).toContain(VisaEligibility.OPEN);
  });
});
