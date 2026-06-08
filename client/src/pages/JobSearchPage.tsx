import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { IJob } from '../types/job';
import { VisaEligibility } from '../types/visa';
import { searchJobs } from '../api/jobs';
import type { SearchResponse } from '../api/jobs';
import { JobCard } from '../components/JobCard';
import { useDebounce } from '../hooks/useDebounce';
import { useAuth } from '../hooks/useAuth';

const VISA_LABELS: Record<string, string> = {
  [VisaEligibility.NZ_CITIZEN_PR]: 'NZ Citizen / PR only',
  [VisaEligibility.WORK_VISA]: 'Work Visa accepted',
  [VisaEligibility.SPONSORSHIP]: 'Sponsorship available',
  [VisaEligibility.OPEN]: 'Open to all',
};

const EXPERIENCE_LABELS: Record<string, string> = {
  graduate: 'Graduate', junior: 'Junior', mid: 'Mid-level', senior: 'Senior',
};

const NZ_CITIES = ['Auckland', 'Wellington', 'Christchurch', 'Hamilton', 'Tauranga', 'Dunedin'];

function Skeleton() {
  return (
    <div className="space-y-3">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse flex gap-4">
          <div className="w-12 h-12 rounded-xl bg-gray-200 shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-2/3" />
            <div className="h-3 bg-gray-100 rounded w-1/3" />
            <div className="flex gap-2 mt-3">
              <div className="h-5 w-16 bg-gray-100 rounded-md" />
              <div className="h-5 w-20 bg-gray-100 rounded-md" />
              <div className="h-5 w-14 bg-gray-100 rounded-md" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-gray-100 pb-5">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{title}</p>
      {children}
    </div>
  );
}

export function JobSearchPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(() => searchParams.get('keyword') ?? '');
  const [heroKeyword, setHeroKeyword] = useState(keyword);
  const debouncedKeyword = useDebounce(keyword, 350);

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
  }, [debouncedKeyword, setSearchParams]);

  // Tag each fetched result with the query string it answers so `loading`
  // and `result` can be derived by comparing against the current params,
  // instead of tracking them as separate state set synchronously in the effect.
  const searchKey = searchParams.toString();
  const [resultState, setResultState] = useState<{ key: string; data: SearchResponse | null } | null>(null);
  const loading = resultState === null || resultState.key !== searchKey;
  const result = resultState && resultState.key === searchKey ? resultState.data : null;

  useEffect(() => {
    const key = searchParams.toString();
    const params: Record<string, string | number | boolean> = {
      page: Math.max(1, Number(searchParams.get('page') ?? '1')),
      limit: 20,
    };
    const kw = searchParams.get('keyword');
    if (kw) params.keyword = kw;
    const loc = searchParams.get('location');
    if (loc) params.location = loc;
    const visa = searchParams.get('visaFilter');
    if (visa) params.visaFilter = visa;
    const exp = searchParams.get('experienceLevel');
    if (exp) params.experienceLevel = exp;
    if (searchParams.get('remote') === 'true') params.remote = true;
    if (searchParams.get('showAll') === 'true') params.showAll = true;

    searchJobs(params as Parameters<typeof searchJobs>[0])
      .then((res) => setResultState({ key, data: res.data as unknown as SearchResponse }))
      .catch(() => setResultState({ key, data: null }));
  }, [searchParams]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setKeyword(heroKeyword);
  };

  const activeFilters = [
    ...(location ? [{ label: location, clear: () => setParam('location', '') }] : []),
    ...(visaFilter ? [{ label: VISA_LABELS[visaFilter] ?? visaFilter, clear: () => setParam('visaFilter', '') }] : []),
    ...(experienceLevel ? [{ label: EXPERIENCE_LABELS[experienceLevel] ?? experienceLevel, clear: () => setParam('experienceLevel', '') }] : []),
    ...(remote ? [{ label: 'Remote', clear: () => toggleBool('remote', false) }] : []),
  ];

  return (
    <div className="min-h-screen">
      {/* Hero search bar */}
      <div className="bg-[#0a3045] py-10 px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-white mb-6">
            Find your next role in New Zealand
          </h1>
          <form onSubmit={handleHeroSearch} className="flex gap-3">
            <div className="flex-1 flex items-center bg-white rounded-xl px-4 gap-3 shadow-lg">
              <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="search"
                value={heroKeyword}
                onChange={(e) => setHeroKeyword(e.target.value)}
                placeholder="Job title, company, or skill"
                className="flex-1 py-3.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none bg-transparent"
              />
            </div>
            <select
              value={location}
              onChange={(e) => setParam('location', e.target.value)}
              className="bg-white rounded-xl px-4 py-3.5 text-sm text-gray-700 shadow-lg focus:outline-none focus:ring-2 focus:ring-brand-500 border-0 min-w-[160px]"
            >
              <option value="">All of New Zealand</option>
              {NZ_CITIES.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <button
              type="submit"
              className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl px-6 py-3.5 text-sm font-semibold transition-colors shadow-lg whitespace-nowrap"
            >
              Search jobs
            </button>
          </form>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex gap-8">
          {/* Filter sidebar */}
          <aside className="w-56 shrink-0 space-y-5">
            {user?.role === 'candidate' && (
              <FilterSection title="Visa matching">
                <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={!showAll}
                    onChange={(e) => toggleBool('showAll', !e.target.checked)}
                    className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-gray-300"
                  />
                  Match my visa status
                </label>
              </FilterSection>
            )}

            <FilterSection title="Visa type">
              <div className="space-y-2">
                {[{ value: '', label: 'Any' }, ...Object.entries(VISA_LABELS).map(([value, label]) => ({ value, label }))].map(({ value, label }) => (
                  <label key={value} className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="visa"
                      checked={visaFilter === value}
                      onChange={() => setParam('visaFilter', value)}
                      className="w-4 h-4 text-brand-600 focus:ring-brand-500 border-gray-300"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </FilterSection>

            <FilterSection title="Experience">
              <div className="space-y-2">
                {Object.entries(EXPERIENCE_LABELS).map(([val, label]) => (
                  <label key={val} className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="exp"
                      checked={experienceLevel === val}
                      onChange={() => setParam('experienceLevel', val)}
                      className="w-4 h-4 text-brand-600 focus:ring-brand-500 border-gray-300"
                    />
                    {label}
                  </label>
                ))}
                {experienceLevel && (
                  <button onClick={() => setParam('experienceLevel', '')} className="text-xs text-brand-600 hover:underline mt-1">
                    Clear
                  </button>
                )}
              </div>
            </FilterSection>

            <div>
              <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remote}
                  onChange={(e) => toggleBool('remote', e.target.checked)}
                  className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-gray-300"
                />
                Remote only
              </label>
            </div>
          </aside>

          {/* Job list */}
          <main className="flex-1 min-w-0">
            {/* Active filters */}
            {activeFilters.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {activeFilters.map((f, i) => (
                  <button
                    key={i}
                    onClick={f.clear}
                    className="flex items-center gap-1.5 text-xs bg-white border border-gray-300 text-gray-700 rounded-full px-3 py-1.5 hover:border-gray-400 transition-colors"
                  >
                    {f.label}
                    <span className="text-gray-400 text-base leading-none">×</span>
                  </button>
                ))}
                <button
                  onClick={() => setSearchParams({})}
                  className="text-xs text-brand-600 hover:underline px-1 py-1.5"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Result count */}
            {!loading && result && (
              <p className="text-sm text-gray-500 mb-4">
                {result.visaFilterApplied ? (
                  <><span className="font-semibold text-gray-900">{result.total}</span> {result.total === 1 ? 'role' : 'roles'} matching your visa status</>
                ) : (
                  <><span className="font-semibold text-gray-900">{result.total}</span> {result.total === 1 ? 'role' : 'roles'} found</>
                )}
              </p>
            )}

            {loading ? (
              <Skeleton />
            ) : !result || result.jobs.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 text-center py-20 text-gray-500">
                <svg className="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <p className="font-semibold text-gray-700 mb-1">No roles found</p>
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
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  onClick={() => setPage(page - 1)}
                  disabled={page <= 1}
                  className="px-4 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  ← Previous
                </button>
                <span className="text-sm text-gray-500 px-3">
                  Page {page} of {result.totalPages}
                </span>
                <button
                  onClick={() => setPage(page + 1)}
                  disabled={page >= result.totalPages}
                  className="px-4 py-2 text-sm bg-white border border-gray-200 rounded-lg hover:border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Next →
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
