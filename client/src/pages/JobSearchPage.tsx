import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { IJob } from '../types/job';
import { VisaEligibility } from '../types/visa';
import { searchJobs } from '../api/jobs';
import type { SearchResponse } from '../api/jobs';
import { JobCard } from '../components/JobCard';
import { useDebounce } from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';

const VISA_LABELS: Record<string, string> = {
  [VisaEligibility.NZ_CITIZEN_PR]: 'NZ Citizen / PR only',
  [VisaEligibility.WORK_VISA]: 'Work Visa accepted',
  [VisaEligibility.SPONSORSHIP]: 'Sponsorship available',
  [VisaEligibility.OPEN]: 'Open to all',
};

const EXPERIENCE_LABELS: Record<string, string> = {
  graduate: 'Graduate',
  junior: 'Junior',
  mid: 'Mid-level',
  senior: 'Senior',
};

const NZ_CITIES = ['Auckland', 'Wellington', 'Christchurch', 'Hamilton', 'Tauranga', 'Dunedin'];

function Skeleton() {
  return (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="bg-white border border-gray-200 rounded-lg p-5 animate-pulse">
          <div className="flex justify-between mb-3">
            <div className="space-y-2 flex-1 mr-4">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-100 rounded w-1/2" />
            </div>
            <div className="h-5 w-32 bg-gray-100 rounded-full" />
          </div>
          <div className="flex gap-2">
            <div className="h-5 w-16 bg-gray-100 rounded" />
            <div className="h-5 w-20 bg-gray-100 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function JobSearchPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(() => searchParams.get('keyword') ?? '');
  const debouncedKeyword = useDebounce(keyword, 300);

  const [result, setResult] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const location = searchParams.get('location') ?? '';
  const visaFilter = searchParams.get('visaFilter') ?? '';
  const experienceLevel = searchParams.get('experienceLevel') ?? '';
  const remote = searchParams.get('remote') === 'true';
  const showAll = searchParams.get('showAll') === 'true';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1'));

  const setParam = (key: string, value: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value); else next.delete(key);
      next.delete('page');
      return next;
    });
  };

  const toggleBool = (key: string, value: boolean) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, 'true'); else next.delete(key);
      next.delete('page');
      return next;
    });
  };

  const setPage = (p: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(p));
      return next;
    });
  };

  useEffect(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (debouncedKeyword) next.set('keyword', debouncedKeyword);
      else next.delete('keyword');
      next.delete('page');
      return next;
    }, { replace: true });
  }, [debouncedKeyword]);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string | number | boolean> = { page, limit: 20 };
    const kw = searchParams.get('keyword');
    if (kw) params.keyword = kw;
    if (location) params.location = location;
    if (visaFilter) params.visaFilter = visaFilter;
    if (experienceLevel) params.experienceLevel = experienceLevel;
    if (remote) params.remote = true;
    if (showAll) params.showAll = true;

    searchJobs(params as Parameters<typeof searchJobs>[0])
      .then((res) => setResult(res.data as unknown as SearchResponse))
      .catch(() => setResult(null))
      .finally(() => setLoading(false));
  }, [searchParams]);

  const activeFilters: { label: string; clear: () => void }[] = [
    ...(location ? [{ label: `📍 ${location}`, clear: () => setParam('location', '') }] : []),
    ...(visaFilter ? [{ label: VISA_LABELS[visaFilter] ?? visaFilter, clear: () => setParam('visaFilter', '') }] : []),
    ...(experienceLevel ? [{ label: EXPERIENCE_LABELS[experienceLevel] ?? experienceLevel, clear: () => setParam('experienceLevel', '') }] : []),
    ...(remote ? [{ label: 'Remote only', clear: () => toggleBool('remote', false) }] : []),
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <input
          type="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search jobs, companies, skills…"
          className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      <div className="flex gap-6">
        <aside className="w-52 shrink-0 space-y-6">
          {user?.role === 'candidate' && (
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Visa Filter</p>
              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={!showAll}
                  onChange={(e) => toggleBool('showAll', !e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                Match my visa status
              </label>
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Visa Type</p>
            <select
              value={visaFilter}
              onChange={(e) => setParam('visaFilter', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
            >
              <option value="">All types</option>
              {Object.entries(VISA_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Location</p>
            <select
              value={location}
              onChange={(e) => setParam('location', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-2.5 py-2 text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
            >
              <option value="">All locations</option>
              {NZ_CITIES.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Experience</p>
            <div className="space-y-2">
              {Object.entries(EXPERIENCE_LABELS).map(([val, label]) => (
                <label key={val} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="exp"
                    checked={experienceLevel === val}
                    onChange={() => setParam('experienceLevel', val)}
                    className="text-indigo-600 focus:ring-indigo-500"
                  />
                  {label}
                </label>
              ))}
              {experienceLevel && (
                <button
                  onClick={() => setParam('experienceLevel', '')}
                  className="text-xs text-indigo-500 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remote}
                onChange={(e) => toggleBool('remote', e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
              Remote only
            </label>
          </div>
        </aside>

        <main className="flex-1 min-w-0">
          {activeFilters.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {activeFilters.map((f, i) => (
                <button
                  key={i}
                  onClick={f.clear}
                  className="flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full px-3 py-1 hover:bg-indigo-100 transition-colors"
                >
                  {f.label} ×
                </button>
              ))}
            </div>
          )}

          {!loading && result && (
            <p className="text-sm text-gray-600 mb-4">
              {result.visaFilterApplied ? (
                <>
                  <span className="font-medium text-indigo-600">{result.total}</span>
                  {' '}role{result.total !== 1 ? 's' : ''} matching your visa status
                </>
              ) : (
                <>
                  <span className="font-medium">{result.total}</span>
                  {' '}role{result.total !== 1 ? 's' : ''} found
                </>
              )}
            </p>
          )}

          {loading ? (
            <Skeleton />
          ) : !result || result.jobs.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <div className="text-4xl mb-3">🔍</div>
              <p className="text-base font-medium mb-1">No roles found</p>
              <p className="text-sm">Try adjusting your filters or search terms</p>
            </div>
          ) : (
            <div className="space-y-3">
              {result.jobs.map((job: IJob) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}

          {result && result.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page <= 1}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                ← Previous
              </button>
              <span className="text-sm text-gray-600">
                Page {page} of {result.totalPages}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= result.totalPages}
                className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Next →
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
