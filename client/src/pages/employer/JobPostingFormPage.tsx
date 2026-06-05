import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AxiosError } from 'axios';
import { VisaEligibility } from '../../types/visa';
import { createJob } from '../../api/jobs';

const VISA_OPTIONS: { value: VisaEligibility; label: string; hint: string }[] = [
  {
    value: VisaEligibility.NZ_CITIZEN_PR,
    label: 'NZ Citizens and Permanent Residents only',
    hint: 'Applicants must hold NZ citizenship or PR status',
  },
  {
    value: VisaEligibility.WORK_VISA,
    label: 'Any valid NZ Work Visa accepted',
    hint: 'Applicants with any current NZ work visa may apply',
  },
  {
    value: VisaEligibility.SPONSORSHIP,
    label: 'Employer sponsorship available (AEWV)',
    hint: 'You will sponsor the Accredited Employer Work Visa for the right candidate',
  },
  {
    value: VisaEligibility.OPEN,
    label: 'Open — no work visa restrictions',
    hint: 'Anyone may apply regardless of visa status',
  },
];

const EXPERIENCE_LEVELS = ['graduate', 'junior', 'mid', 'senior'] as const;

export function JobPostingFormPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [remote, setRemote] = useState(false);
  const [skillsInput, setSkillsInput] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<typeof EXPERIENCE_LEVELS[number]>('junior');
  const [visaEligibility, setVisaEligibility] = useState<VisaEligibility>(VisaEligibility.OPEN);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const skills = skillsInput.split(',').map((s) => s.trim()).filter(Boolean);
      await createJob({
        title,
        description,
        company,
        location,
        salaryMin: salaryMin ? Number(salaryMin) : undefined,
        salaryMax: salaryMax ? Number(salaryMax) : undefined,
        remote,
        skills,
        experienceLevel,
        visaEligibility,
      });
      navigate('/employer/dashboard');
    } catch (err) {
      const axiosErr = err as AxiosError<{ error: string; details?: Record<string, string[]> }>;
      const details = axiosErr.response?.data?.details;
      if (details) {
        const msgs = Object.values(details).flat().join('. ');
        setError(msgs);
      } else {
        setError(axiosErr.response?.data?.error ?? 'Failed to post job. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Post a Job</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Job Details</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              minLength={3}
              placeholder="e.g. Senior React Developer"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company *</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                placeholder="e.g. Auckland"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <div className="relative">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                minLength={20}
                maxLength={5000}
                rows={7}
                placeholder="Describe the role, responsibilities, and what you're looking for…"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
              <span className={`absolute bottom-2 right-3 text-xs ${description.length > 4800 ? 'text-red-400' : 'text-gray-400'}`}>
                {description.length}/5000
              </span>
            </div>
          </div>
        </section>

        <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Requirements</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level *</label>
            <div className="grid grid-cols-4 gap-2">
              {EXPERIENCE_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setExperienceLevel(level)}
                  className={`py-2 rounded-lg text-sm font-medium border capitalize transition-colors ${
                    experienceLevel === level
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300 bg-white'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Skills <span className="text-gray-400 font-normal">(comma-separated)</span>
            </label>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="React, TypeScript, Node.js, PostgreSQL"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Salary (NZD)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 text-sm">$</span>
                <input
                  type="number"
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(e.target.value)}
                  min={0}
                  placeholder="65000"
                  className="w-full border border-gray-300 rounded-lg pl-7 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Salary (NZD)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 text-sm">$</span>
                <input
                  type="number"
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(e.target.value)}
                  min={0}
                  placeholder="90000"
                  className="w-full border border-gray-300 rounded-lg pl-7 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={remote}
              onChange={(e) => setRemote(e.target.checked)}
              className="rounded text-indigo-600"
            />
            This role is remote-friendly
          </label>
        </section>

        <section className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Visa Eligibility *</h2>
          <p className="text-xs text-gray-500 mb-4">
            This field is required and shown to candidates when searching for jobs.
          </p>
          <div className="space-y-2">
            {VISA_OPTIONS.map(({ value, label, hint }) => (
              <label
                key={value}
                className={`flex items-start gap-3 border rounded-lg px-4 py-3 cursor-pointer transition-colors ${
                  visaEligibility === value
                    ? 'border-indigo-400 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="visaEligibility"
                  value={value}
                  checked={visaEligibility === value}
                  onChange={() => setVisaEligibility(value)}
                  className="text-indigo-600 mt-0.5 shrink-0"
                />
                <div>
                  <span className="text-sm font-medium text-gray-700">{label}</span>
                  <p className="text-xs text-gray-500 mt-0.5">{hint}</p>
                </div>
              </label>
            ))}
          </div>
        </section>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate('/employer/dashboard')}
            className="flex-1 border border-gray-200 text-gray-600 rounded-lg py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Posting…' : 'Post Job'}
          </button>
        </div>
      </form>
    </div>
  );
}
