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

function SkeletonDetail() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse">
      <div className="h-4 w-24 bg-gray-200 rounded mb-6" />
      <div className="flex gap-8">
        <div className="flex-1">
          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
            <div className="h-6 w-2/3 bg-gray-200 rounded mb-3" />
            <div className="h-4 w-1/3 bg-gray-100 rounded mb-4" />
            <div className="flex gap-3">
              <div className="h-4 w-20 bg-gray-100 rounded" />
              <div className="h-4 w-20 bg-gray-100 rounded" />
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="space-y-3">
              {[...Array(8)].map((_, i) => (
                <div key={i} className={`h-3 bg-gray-100 rounded ${i % 3 === 2 ? 'w-3/4' : 'w-full'}`} />
              ))}
            </div>
          </div>
        </div>
        <div className="w-72 shrink-0">
          <div className="h-40 bg-gray-100 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<IJob | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getJob(id)
      .then((res) => setJob(res.data as unknown as IJob))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <SkeletonDetail />;

  if (notFound || !job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="text-4xl mb-4">😕</div>
        <p className="text-lg font-medium text-gray-700 mb-2">Job listing not found</p>
        <p className="text-sm text-gray-500 mb-6">This role may have been removed or the link is incorrect.</p>
        <Link to="/jobs" className="text-indigo-600 hover:underline text-sm">
          ← Browse all jobs
        </Link>
      </div>
    );
  }

  const salary = formatSalary(job.salaryMin, job.salaryMax);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Link to="/jobs" className="text-sm text-indigo-600 hover:underline mb-6 inline-block">
        ← Back to search
      </Link>

      <div className="flex gap-8 items-start">
        <div className="flex-1 min-w-0">
          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-5">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
                <p className="text-gray-600 mt-1 text-base">{job.company}</p>
              </div>
              <VisaBadge visaEligibility={job.visaEligibility} size="md" />
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-500 border-t border-gray-100 pt-4">
              <span>📍 {job.location}</span>
              {job.remote && <span className="text-indigo-600 font-medium">🏠 Remote</span>}
              <span className="capitalize">🎓 {job.experienceLevel}</span>
              {salary && <span>💰 {salary}</span>}
              <span className="ml-auto text-gray-400">
                Posted {new Date(job.createdAt).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-5">
            <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-4">About this role</h2>
            <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
              {job.description}
            </div>
          </div>

          {job.skills.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((skill) => (
                  <span key={skill} className="text-sm bg-gray-100 text-gray-700 rounded-lg px-3 py-1">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="w-72 shrink-0">
          <div className="sticky top-20">
            <ApplyGate jobId={job._id} jobTitle={job.title} />
            <div className="mt-4 bg-white border border-gray-200 rounded-xl p-4">
              <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">Visa Requirement</h3>
              <VisaBadge visaEligibility={job.visaEligibility} size="md" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
