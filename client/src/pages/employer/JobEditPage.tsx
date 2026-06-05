import { useState, useEffect, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AxiosError } from 'axios';
import { VisaEligibility } from '../../types/visa';
import type { IJob } from '../../types/job';
import { getJob, updateJob } from '../../api/jobs';

const VISA_OPTIONS: { value: VisaEligibility; label: string }[] = [
  { value: VisaEligibility.NZ_CITIZEN_PR, label: 'NZ Citizens and Permanent Residents only' },
  { value: VisaEligibility.WORK_VISA,     label: 'Any valid NZ Work Visa accepted' },
  { value: VisaEligibility.SPONSORSHIP,   label: 'Employer sponsorship available (AEWV)' },
  { value: VisaEligibility.OPEN,          label: 'Open — no work visa restrictions' },
];

const EXPERIENCE_LEVELS = ['graduate', 'junior', 'mid', 'senior'] as const;

export function JobEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [fetching, setFetching] = useState(true);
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

  useEffect(() => {
    if (!id) return;
    getJob(id)
      .then((r) => {
        const job = r.data as unknown as IJob;
        setTitle(job.title);
        setDescription(job.description);
        setCompany(job.company);
        setLocation(job.location);
        setSalaryMin(job.salaryMin ? String(job.salaryMin) : '');
        setSalaryMax(job.salaryMax ? String(job.salaryMax) : '');
        setRemote(job.remote);
        setSkillsInput(job.skills.join(', '));
        setExperienceLevel(job.experienceLevel);
        setVisaEligibility(job.visaEligibility);
      })
      .catch(() => setError('Job not found'))
      .finally(() => setFetching(false));
  }, [id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setError('');
    setLoading(true);
    try {
      const skills = skillsInput.split(',').map((s) => s.trim()).filter(Boolean);
      await updateJob(id, {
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
      const axiosErr = err as AxiosError<{ error: string }>;
      setError(axiosErr.response?.data?.error ?? 'Failed to update job.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="max-w-2xl mx-auto px-4 py-10 text-sm text-gray-500">Loading…</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Edit Job Posting</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Job Details</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Job Title *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company *</label>
              <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
              <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <div className="relative">
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} required minLength={20} maxLength={5000} rows={7}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              <span className="absolute bottom-2 right-3 text-xs text-gray-400">{description.length}/5000</span>
            </div>
          </div>
        </section>

        <section className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Requirements</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level *</label>
            <div className="grid grid-cols-4 gap-2">
              {EXPERIENCE_LEVELS.map((level) => (
                <button key={level} type="button" onClick={() => setExperienceLevel(level)}
                  className={`py-2 rounded-lg text-sm font-medium border capitalize transition-colors ${
                    experienceLevel === level ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300 bg-white'
                  }`}>
                  {level}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Skills <span className="text-gray-400 font-normal">(comma-separated)</span></label>
            <input type="text" value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} placeholder="React, TypeScript, Node.js"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Salary (NZD)</label>
              <input type="number" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} min={0} placeholder="65000"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Salary (NZD)</label>
              <input type="number" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} min={0} placeholder="90000"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} className="rounded text-indigo-600" />
            Remote-friendly
          </label>
        </section>

        <section className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-4">Visa Eligibility *</h2>
          <div className="space-y-2">
            {VISA_OPTIONS.map(({ value, label }) => (
              <label key={value} className={`flex items-center gap-3 border rounded-lg px-4 py-3 cursor-pointer transition-colors ${
                visaEligibility === value ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}>
                <input type="radio" name="visaEligibility" value={value} checked={visaEligibility === value}
                  onChange={() => setVisaEligibility(value)} className="text-indigo-600" />
                <span className="text-sm text-gray-700">{label}</span>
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
          <button type="button" onClick={() => navigate('/employer/dashboard')}
            className="flex-1 border border-gray-200 text-gray-600 rounded-lg py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="flex-1 bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors">
            {loading ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
