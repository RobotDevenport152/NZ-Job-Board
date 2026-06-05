import { Link } from 'react-router-dom';
import type { IJob } from '../types/job';
import { VisaBadge } from './VisaBadge';

interface JobCardProps {
  job: IJob;
}

function formatSalary(min?: number, max?: number): string {
  if (!min && !max) return '';
  const fmt = (n: number) => `$${Math.round(n / 1000)}k`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

export function JobCard({ job }: JobCardProps) {
  const salary = formatSalary(job.salaryMin, job.salaryMax);

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="block bg-white border border-gray-200 rounded-lg p-5 hover:border-indigo-300 hover:shadow-sm transition-all group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-base font-medium text-gray-900 group-hover:text-indigo-600 transition-colors truncate">
            {job.title}
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">
            {job.company} &middot; {job.location}
            {job.remote && <span className="ml-2 text-indigo-500 font-medium">Remote</span>}
          </p>
        </div>
        <div className="shrink-0">
          <VisaBadge visaEligibility={job.visaEligibility} />
        </div>
      </div>

      {job.skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 5).map((skill) => (
            <span key={skill} className="text-xs bg-gray-100 text-gray-600 rounded px-2 py-0.5">
              {skill}
            </span>
          ))}
          {job.skills.length > 5 && (
            <span className="text-xs text-gray-400">+{job.skills.length - 5}</span>
          )}
        </div>
      )}

      <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
        <span className="capitalize">{job.experienceLevel}</span>
        {salary && <span>{salary}</span>}
        <span className="ml-auto text-xs text-gray-400">
          {new Date(job.createdAt).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' })}
        </span>
      </div>
    </Link>
  );
}
