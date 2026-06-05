import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { IJob } from '../../types/job';
import { getMyJobs, deleteJob } from '../../api/jobs';
import { VisaBadge } from '../../components/VisaBadge';

export function EmployerDashboardPage() {
  const [jobs, setJobs] = useState<IJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyJobs()
      .then((r) => setJobs(r.data as unknown as IJob[]))
      .finally(() => setLoading(false));
  }, []);

  const handleClose = async (id: string) => {
    if (!confirm('Close this job listing?')) return;
    await deleteJob(id);
    setJobs((prev) => prev.map((j) => j._id === id ? { ...j, status: 'closed' } : j));
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-10 text-sm text-gray-500">Loading…</div>;
  }

  const active = jobs.filter((j) => j.status === 'active');
  const closed = jobs.filter((j) => j.status === 'closed');

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">My Job Postings</h1>
        <Link
          to="/employer/jobs/new"
          className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          + Post a Job
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-indigo-600">{active.length}</div>
          <div className="text-xs text-gray-500 mt-1">Active listings</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-gray-400">{closed.length}</div>
          <div className="text-xs text-gray-500 mt-1">Closed listings</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-gray-600">{jobs.length}</div>
          <div className="text-xs text-gray-500 mt-1">Total posted</div>
        </div>
      </div>

      {jobs.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">📝</div>
          <p className="text-base font-medium mb-2">No job postings yet</p>
          <Link to="/employer/jobs/new" className="text-sm text-indigo-500 hover:underline">
            Post your first job
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job._id} className={`bg-white border rounded-xl p-5 ${job.status === 'closed' ? 'border-gray-100 opacity-70' : 'border-gray-200'}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="text-base font-medium text-gray-900">{job.title}</h3>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      job.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {job.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {job.location}{job.remote ? ' · Remote' : ''}
                  </p>
                </div>
                <VisaBadge visaEligibility={job.visaEligibility} />
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-4 text-sm">
                <Link to={`/jobs/${job._id}`} className="text-indigo-600 hover:underline">View listing</Link>
                <Link to={`/employer/jobs/${job._id}/edit`} className="text-gray-600 hover:underline">Edit</Link>
                <Link to={`/employer/jobs/${job._id}/applications`} className="text-gray-600 hover:underline">Applications</Link>
                {job.status === 'active' && (
                  <button
                    onClick={() => handleClose(job._id)}
                    className="ml-auto text-xs text-red-400 hover:underline"
                  >
                    Close listing
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
