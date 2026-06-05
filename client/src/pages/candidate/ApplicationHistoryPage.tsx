import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { IApplication } from '../../types/application';
import type { IJob } from '../../types/job';
import { getMyApplications } from '../../api/applications';

const STATUS_STYLE: Record<string, string> = {
  pending:     'bg-gray-100 text-gray-600',
  reviewed:    'bg-blue-100 text-blue-700',
  shortlisted: 'bg-green-100 text-green-700',
  rejected:    'bg-red-100 text-red-600',
};

export function ApplicationHistoryPage() {
  const [applications, setApplications] = useState<IApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyApplications()
      .then((r) => setApplications(r.data as unknown as IApplication[]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-10 text-sm text-gray-500">Loading…</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">My Applications</h1>
        <Link to="/jobs" className="text-sm text-indigo-600 hover:underline">Browse more jobs →</Link>
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">📋</div>
          <p className="text-base font-medium mb-2">No applications yet</p>
          <p className="text-sm mb-4">Start applying to jobs that match your visa status</p>
          <Link to="/jobs" className="text-sm text-indigo-500 hover:underline">Browse jobs</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => {
            const job = typeof app.jobId === 'object' ? (app.jobId as unknown as IJob) : null;
            return (
              <div key={app._id} className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    {job ? (
                      <>
                        <Link
                          to={`/jobs/${job._id}`}
                          className="text-sm font-medium text-gray-900 hover:text-indigo-600 transition-colors"
                        >
                          {job.title}
                        </Link>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {job.company} &middot; {job.location}
                        </p>
                      </>
                    ) : (
                      <span className="text-sm font-medium text-gray-900">Job listing</span>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      Applied {new Date(app.appliedAt).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <span className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STATUS_STYLE[app.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {app.status}
                  </span>
                </div>
                {app.coverNote && (
                  <p className="mt-3 text-xs text-gray-500 italic border-t border-gray-100 pt-3">
                    "{app.coverNote}"
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
