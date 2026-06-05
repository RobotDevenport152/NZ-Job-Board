import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CandidateVisaStatus } from '../../types/visa';
import type { ICandidateProfile, IExperience, IEducation } from '../../types/profile';
import { getMyProfile, upsertProfile } from '../../api/profiles';

const VISA_STATUS_LABELS: Record<CandidateVisaStatus, string> = {
  [CandidateVisaStatus.CITIZEN]: 'NZ Citizen',
  [CandidateVisaStatus.PERMANENT_RESIDENT]: 'Permanent Resident',
  [CandidateVisaStatus.WORK_VISA_OPEN]: 'Work Visa – Open (e.g. Post-Study Work Visa)',
  [CandidateVisaStatus.WORK_VISA_EMPLOYER_SPECIFIC]: 'Work Visa – Employer Specific',
  [CandidateVisaStatus.STUDENT_VISA]: 'Student Visa',
  [CandidateVisaStatus.VISITOR_VISA]: 'Visitor Visa',
};

const CITIZEN_STATUSES = new Set<CandidateVisaStatus>([
  CandidateVisaStatus.CITIZEN,
  CandidateVisaStatus.PERMANENT_RESIDENT,
]);

const emptyExp = (): IExperience => ({
  title: '', company: '', startDate: '', current: false,
});

const emptyEdu = (): IEducation => ({
  institution: '', degree: '', field: '', graduationYear: new Date().getFullYear(),
});

export function ProfileEditPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const [visaStatus, setVisaStatus] = useState<CandidateVisaStatus>(CandidateVisaStatus.CITIZEN);
  const [visaExpiryDate, setVisaExpiryDate] = useState('');
  const [headline, setHeadline] = useState('');
  const [experienceYears, setExperienceYears] = useState(0);
  const [skillsInput, setSkillsInput] = useState('');
  const [experience, setExperience] = useState<IExperience[]>([]);
  const [education, setEducation] = useState<IEducation[]>([]);

  useEffect(() => {
    getMyProfile()
      .then((r) => {
        const p = r.data as unknown as ICandidateProfile;
        setVisaStatus(p.visaStatus);
        setVisaExpiryDate(p.visaExpiryDate ? String(p.visaExpiryDate).slice(0, 10) : '');
        setHeadline(p.headline ?? '');
        setExperienceYears(p.experienceYears);
        setSkillsInput(p.skills.join(', '));
        setExperience(p.experience.map((e) => ({
          ...e,
          startDate: String(e.startDate).slice(0, 10),
          endDate:   e.endDate ? String(e.endDate).slice(0, 10) : undefined,
        })));
        setEducation(p.education);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const needsExpiry = !CITIZEN_STATUSES.has(visaStatus);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const skills = skillsInput.split(',').map((s) => s.trim()).filter(Boolean);
      await upsertProfile({
        visaStatus,
        visaExpiryDate: needsExpiry && visaExpiryDate ? visaExpiryDate : undefined,
        headline:        headline || undefined,
        experienceYears,
        skills,
        experience,
        education,
      });
      setSaved(true);
      setTimeout(() => navigate('/candidate/dashboard'), 1200);
    } catch {
      setError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const updateExp = (i: number, patch: Partial<IExperience>) =>
    setExperience((prev) => prev.map((e, idx) => idx === i ? { ...e, ...patch } : e));

  const updateEdu = (i: number, patch: Partial<IEducation>) =>
    setEducation((prev) => prev.map((e, idx) => idx === i ? { ...e, ...patch } : e));

  if (loading) {
    return <div className="max-w-2xl mx-auto px-4 py-10 text-sm text-gray-500">Loading…</div>;
  }

  if (saved) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-3xl mb-3">✅</div>
        <p className="text-base font-medium text-green-700">Profile saved! Redirecting…</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Edit Profile</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Visa Status</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Visa Status *</label>
            <select
              value={visaStatus}
              onChange={(e) => setVisaStatus(e.target.value as CandidateVisaStatus)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              {Object.entries(VISA_STATUS_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>
          {needsExpiry && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Visa Expiry Date</label>
              <input
                type="date"
                value={visaExpiryDate}
                onChange={(e) => setVisaExpiryDate(e.target.value)}
                min={new Date().toISOString().slice(0, 10)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}
        </section>

        <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide">About</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Headline</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Graduate Full-Stack Developer"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
            <input
              type="number"
              value={experienceYears}
              onChange={(e) => setExperienceYears(Math.max(0, Number(e.target.value)))}
              min={0}
              className="w-36 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Skills <span className="text-gray-400 font-normal">(comma-separated)</span>
            </label>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="React, TypeScript, Node.js"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </section>

        <section className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Work Experience</h2>
            <button
              type="button"
              onClick={() => setExperience((prev) => [...prev, emptyExp()])}
              className="text-xs text-indigo-600 hover:underline font-medium"
            >
              + Add position
            </button>
          </div>
          <div className="space-y-4">
            {experience.map((exp, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-gray-500">Position {i + 1}</span>
                  <button
                    type="button"
                    onClick={() => setExperience((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-xs text-red-400 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Job Title *</label>
                    <input
                      type="text"
                      value={exp.title}
                      onChange={(e) => updateExp(i, { title: e.target.value })}
                      required
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Company *</label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExp(i, { company: e.target.value })}
                      required
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Start Date *</label>
                    <input
                      type="date"
                      value={String(exp.startDate)}
                      onChange={(e) => updateExp(i, { startDate: e.target.value })}
                      required
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  {!exp.current && (
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">End Date</label>
                      <input
                        type="date"
                        value={String(exp.endDate ?? '')}
                        onChange={(e) => updateExp(i, { endDate: e.target.value })}
                        className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  )}
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exp.current}
                    onChange={(e) => updateExp(i, { current: e.target.checked, endDate: undefined })}
                    className="rounded text-indigo-600"
                  />
                  Currently working here
                </label>
              </div>
            ))}
            {experience.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-2">No experience added yet</p>
            )}
          </div>
        </section>

        <section className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Education</h2>
            <button
              type="button"
              onClick={() => setEducation((prev) => [...prev, emptyEdu()])}
              className="text-xs text-indigo-600 hover:underline font-medium"
            >
              + Add education
            </button>
          </div>
          <div className="space-y-4">
            {education.map((edu, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-gray-500">Education {i + 1}</span>
                  <button
                    type="button"
                    onClick={() => setEducation((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-xs text-red-400 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Institution *</label>
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) => updateEdu(i, { institution: e.target.value })}
                      required
                      placeholder="e.g. University of Auckland"
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Degree *</label>
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => updateEdu(i, { degree: e.target.value })}
                      required
                      placeholder="e.g. Bachelor of Science"
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Field of Study *</label>
                    <input
                      type="text"
                      value={edu.field}
                      onChange={(e) => updateEdu(i, { field: e.target.value })}
                      required
                      placeholder="e.g. Computer Science"
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Graduation Year *</label>
                    <input
                      type="number"
                      value={edu.graduationYear}
                      onChange={(e) => updateEdu(i, { graduationYear: Number(e.target.value) })}
                      required
                      min={1980}
                      max={2030}
                      className="w-full border border-gray-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>
            ))}
            {education.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-2">No education added yet</p>
            )}
          </div>
        </section>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
