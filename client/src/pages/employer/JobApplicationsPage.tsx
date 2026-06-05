import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { IApplication } from '../../types/application';
import { getJobApplications } from '../../api/applications';

const STATUS_STYLE: Record<string, string> = {
  pending:     'bg-gray-100 text-gray-600',
  reviewed:    'bg-blue-100 text-blue-700',
  shortlisted: 'bg-green-100 text-green-700',
  rejected:    'bg-red-100 text-red-600',
};

export function JobApplicationsPage() {
  const { id } = useParams<{ id: string }>();
  const [applications, setApplications] = useState<IApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getJobApplications(id)
      .then((r) => setApplications(r.data as unknown as IApplication[]))
      .catch(() => setError('Could not load applications'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-10 text-sm text-gray-500">Loading…</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/employer/dashboard" className="text-sm text-indigo-600 hover:underline">
          ← Back to dashboard
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Applications</h1>
      </div>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      {applications.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">📬</div>
          <p className="text-base font-medium mb-2">No applications yet</p>
          <p className="text-sm">Applications will appear here when candidates apply</p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-gray-600 mb-2">{applications.length} application{applications.length !== 1 ? 's' : ''}</p>
          {applications.map((app) => {
            const candidate = typeof app.candidateId === 'object'
              ? (app.candidateId as unknown as { email: string })
              : null;
            return (
              <div key={app._id} className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {candidate?.email ?? `Candidate`}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Applied {new Date(app.appliedAt).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <span className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STATUS_STYLE[app.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {app.status}
                  </span>
                </div>
                {app.coverNote && (
                  <p className="mt-3 text-sm text-gray-600 border-t border-gray-100 pt-3">
                    {app.coverNote}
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
