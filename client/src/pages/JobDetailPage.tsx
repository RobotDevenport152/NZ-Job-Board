import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { IJob } from '../types/job';
import { getJob } from '../api/jobs';
import { VisaBadge } from '../components/VisaBadge';
import { ApplyGate } from '../components/ApplyGate';

function formatSalary(min?: number, max?: number): string {
  if (!min && !max) return '';
  const fmt = (n: number) => `$${n.toLocaleString('en-NZ')}`;
  if (min && max) return `${fmt(min)} – ${fmt(max)} / year`;
  if (min) return `From ${fmt(min)} / year`;
  return `Up to ${fmt(max!)} / year`;
}

const COMPANY_COLORS = [
  'bg-blue-500', 'bg-violet-500', 'bg-rose-500', 'bg-amber-500',
  'bg-teal-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-pink-500',
  'bg-emerald-500', 'bg-orange-500',
];

function companyColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COMPANY_COLORS[Math.abs(hash) % COMPANY_COLORS.length];
}

function companyInitials(name: string): string {
  return name.split(/[\s&]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

const EXPERIENCE_LABEL: Record<string, string> = {
  graduate: 'Graduate', junior: 'Junior', mid: 'Mid-level', senior: 'Senior',
};

function SkeletonDetail() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-8 animate-pulse">
      <div className="h-4 w-24 bg-gray-200 rounded mb-6" />
      <div className="flex gap-8">
        <div className="flex-1 space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
            <div className="h-7 w-2/3 bg-gray-200 rounded" />
            <div className="h-4 w-1/3 bg-gray-100 rounded" />
            <div className="flex gap-3 pt-2">
              {[...Array(4)].map((_, i) => <div key={i} className="h-4 w-20 bg-gray-100 rounded" />)}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className={`h-3 bg-gray-100 rounded ${i % 3 === 2 ? 'w-3/4' : 'w-full'}`} />
            ))}
          </div>
        </div>
        <div className="w-72 shrink-0">
          <div className="h-52 bg-gray-100 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  // Remount on `id` change so loading/job/notFound reset to their initial
  // values without needing a synchronous setState at the top of the effect.
  return <JobDetailContent key={id} id={id} />;
}

function JobDetailContent({ id }: { id?: string }) {
  const [job, setJob] = useState<IJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    getJob(id)
      .then((res) => setJob(res.data as unknown as IJob))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <SkeletonDetail />;

  if (notFound || !job) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <p className="text-5xl mb-4">😕</p>
        <p className="text-xl font-semibold text-gray-800 mb-2">Job listing not found</p>
        <p className="text-sm text-gray-500 mb-8">This role may have been removed or the link is incorrect.</p>
        <Link to="/jobs" className="text-brand-600 hover:underline text-sm font-medium">← Browse all jobs</Link>
      </div>
    );
  }

  const salary = formatSalary(job.salaryMin, job.salaryMax);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to results
      </Link>

      <div className="flex gap-8 items-start">
        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* Job header card */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex gap-4 items-start mb-5">
              <div className={`w-16 h-16 rounded-xl shrink-0 ${companyColor(job.company)} flex items-center justify-center text-white font-bold text-lg select-none`}>
                {companyInitials(job.company)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 leading-tight">{job.title}</h1>
                    <p className="text-base text-gray-600 mt-0.5 font-medium">{job.company}</p>
                  </div>
                  <VisaBadge visaEligibility={job.visaEligibility} size="md" />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-gray-500 pt-4 border-t border-gray-100">
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {job.location}
                {job.remote && <span className="ml-1 text-brand-600 font-medium">(Remote)</span>}
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                {EXPERIENCE_LABEL[job.experienceLevel] ?? job.experienceLevel}
              </span>
              {salary && (
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {salary}
                </span>
              )}
              <span className="ml-auto text-gray-400 text-xs">
                Posted {new Date(job.createdAt).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">About this role</h2>
            <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
              {job.description}
            </div>
          </div>

          {/* Skills */}
          {job.skills.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Skills & technologies</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span key={skill} className="text-sm bg-gray-100 text-gray-700 rounded-lg px-3 py-1.5 font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-72 shrink-0 sticky top-24 space-y-4">
          <ApplyGate jobId={job._id} jobTitle={job.title} />

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Visa requirement</h3>
            <VisaBadge visaEligibility={job.visaEligibility} size="md" />
            <p className="text-xs text-gray-500 mt-3 leading-relaxed">
              {job.visaEligibility === 'NZ_CITIZEN_PR' && 'This role requires NZ Citizenship or Permanent Residency. Work visas are not accepted.'}
              {job.visaEligibility === 'WORK_VISA' && 'Candidates with any valid NZ work visa may apply for this role.'}
              {job.visaEligibility === 'SPONSORSHIP' && 'This employer can sponsor an Accredited Employer Work Visa (AEWV) for the right candidate.'}
              {job.visaEligibility === 'OPEN' && 'This role has no visa restrictions. All candidates are welcome to apply.'}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">About {job.company}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              {job.company} is hiring for this role. Sign in or create an account to apply and check your visa eligibility instantly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
