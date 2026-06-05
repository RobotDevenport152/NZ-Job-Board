import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { IApplication } from '../../types/application';
import type { IJob } from '../../types/job';
import type { ICandidateProfile } from '../../types/profile';
import { getMyApplications } from '../../api/applications';
import { getMyProfile } from '../../api/profiles';

const STATUS_STYLE: Record<string, string> = {
  pending:     'bg-gray-100 text-gray-600',
  reviewed:    'bg-blue-100 text-blue-700',
  shortlisted: 'bg-green-100 text-green-700',
  rejected:    'bg-red-100 text-red-600',
};

export function CandidateDashboardPage() {
  const [applications, setApplications] = useState<IApplication[]>([]);
  const [profile, setProfile] = useState<ICandidateProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getMyApplications()
        .then((r) => setApplications(r.data as unknown as IApplication[]))
        .catch(() => {}),
      getMyProfile()
        .then((r) => setProfile(r.data as unknown as ICandidateProfile))
        .catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-10 text-sm text-gray-500">Loading…</div>;
  }

  const visaLabel = profile?.visaStatus?.replace(/_/g, ' ') ?? null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">My Dashboard</h1>
        <Link to="/jobs" className="text-sm text-indigo-600 hover:underline">
          Browse jobs →
        </Link>
      </div>

      {!profile && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium text-amber-800 mb-2">
            Complete your profile to start applying for jobs
          </p>
          <Link
            to="/candidate/profile"
            className="inline-block text-sm bg-amber-600 text-white rounded-lg px-4 py-1.5 hover:bg-amber-700 transition-colors font-medium"
          >
            Set up profile
          </Link>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-indigo-600">{applications.length}</div>
          <div className="text-xs text-gray-500 mt-1">Applications sent</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-600">
            {applications.filter((a) => a.status === 'shortlisted').length}
          </div>
          <div className="text-xs text-gray-500 mt-1">Shortlisted</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          {visaLabel ? (
            <>
              <div className="text-sm font-semibold text-gray-700 leading-tight">{visaLabel}</div>
              <div className="text-xs text-gray-500 mt-1">Visa status</div>
            </>
          ) : (
            <>
              <div className="text-2xl text-gray-300">—</div>
              <div className="text-xs text-gray-500 mt-1">Visa status</div>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-900">Recent applications</h2>
        {applications.length > 3 && (
          <Link to="/candidate/applications" className="text-xs text-indigo-600 hover:underline">
            View all ({applications.length})
          </Link>
        )}
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          <p className="text-base mb-3">No applications yet</p>
          <Link to="/jobs" className="text-sm text-indigo-500 hover:underline">Browse available roles</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {applications.slice(0, 5).map((app) => {
            const job = typeof app.jobId === 'object' ? (app.jobId as unknown as IJob) : null;
            return (
              <div
                key={app._id}
                className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex items-center justify-between"
              >
                <div>
                  {job ? (
                    <Link
                      to={`/jobs/${job._id}`}
                      className="text-sm font-medium text-gray-900 hover:text-indigo-600"
                    >
                      {job.title}
                    </Link>
                  ) : (
                    <span className="text-sm font-medium text-gray-900">Job listing</span>
                  )}
                  {job && <p className="text-xs text-gray-500 mt-0.5">{job.company}</p>}
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(app.appliedAt).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STATUS_STYLE[app.status] ?? 'bg-gray-100 text-gray-600'}`}>
                  {app.status}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
