import { Link } from 'react-router-dom';
import type { IJob } from '../types/job';
import { VisaBadge } from './VisaBadge';

interface JobCardProps {
  job: IJob;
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
  return name
    .split(/[\s&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

function isRecentlyPosted(date: string): boolean {
  return Date.now() - new Date(date).getTime() < 24 * 60 * 60 * 1000;
}

function relativeTime(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return mins <= 1 ? 'Just posted' : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  return new Date(date).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' });
}

function formatSalary(min?: number, max?: number): string {
  if (!min && !max) return '';
  const fmt = (n: number) => `$${Math.round(n / 1000)}k`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `from ${fmt(min)}`;
  return `up to ${fmt(max!)}`;
}

const EXPERIENCE_LABEL: Record<string, string> = {
  graduate: 'Graduate', junior: 'Junior', mid: 'Mid-level', senior: 'Senior',
};

export function JobCard({ job }: JobCardProps) {
  const salary = formatSalary(job.salaryMin, job.salaryMax);
  const isNew = isRecentlyPosted(job.createdAt);

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="group flex gap-4 bg-white rounded-xl border border-gray-200 p-5 hover:border-brand-400 hover:shadow-md transition-all duration-150"
    >
      <div className={`w-12 h-12 rounded-xl shrink-0 ${companyColor(job.company)} flex items-center justify-center text-white font-bold text-sm select-none`}>
        {companyInitials(job.company)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-gray-900 group-hover:text-brand-600 transition-colors truncate text-[15px] leading-snug">
                {job.title}
              </h3>
              {isNew && (
                <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider bg-brand-600 text-white px-1.5 py-0.5 rounded">
                  New
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mt-0.5">
              {job.company}
              <span className="mx-1.5 text-gray-300">·</span>
              {job.location}
              {job.remote && (
                <>
                  <span className="mx-1.5 text-gray-300">·</span>
                  <span className="text-brand-600 font-medium">Remote</span>
                </>
              )}
            </p>
          </div>
          <span className="shrink-0 text-xs text-gray-400 mt-0.5 whitespace-nowrap">
            {relativeTime(job.createdAt)}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs bg-gray-100 text-gray-600 rounded-md px-2 py-0.5">
            {EXPERIENCE_LABEL[job.experienceLevel] ?? job.experienceLevel}
          </span>
          {salary && (
            <span className="text-xs bg-gray-100 text-gray-600 rounded-md px-2 py-0.5">
              {salary}
            </span>
          )}
          {job.skills.slice(0, 3).map((skill) => (
            <span key={skill} className="text-xs bg-gray-50 text-gray-500 border border-gray-200 rounded-md px-2 py-0.5">
              {skill}
            </span>
          ))}
          {job.skills.length > 3 && (
            <span className="text-xs text-gray-400">+{job.skills.length - 3}</span>
          )}
          <span className="ml-auto shrink-0">
            <VisaBadge visaEligibility={job.visaEligibility} />
          </span>
        </div>
      </div>
    </Link>
  );
}
