import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/jobs');
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <Link to="/jobs" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
            </svg>
          </div>
          <span className="font-bold text-gray-900 text-lg tracking-tight">NZJobs</span>
        </Link>

        <nav className="flex items-center gap-1 text-sm font-medium">
          <Link to="/jobs" className="px-3 py-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors">
            Browse jobs
          </Link>

          {user ? (
            <>
              {user.role === 'candidate' && (
                <>
                  <Link to="/candidate/dashboard" className="px-3 py-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors">
                    Dashboard
                  </Link>
                  <Link to="/candidate/profile" className="px-3 py-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors">
                    Profile
                  </Link>
                </>
              )}
              {user.role === 'employer' && (
                <Link to="/employer/dashboard" className="px-3 py-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors">
                  My jobs
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="px-3 py-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Sign out
              </button>
              {user.role === 'employer' && (
                <Link
                  to="/employer/jobs/new"
                  className="ml-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg px-4 py-2 transition-colors"
                >
                  Post a job
                </Link>
              )}
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors">
                Sign in
              </Link>
              <Link to="/register" className="px-3 py-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors">
                Register
              </Link>
              <Link
                to="/employer/jobs/new"
                className="ml-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg px-4 py-2 transition-colors"
              >
                Post a job
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
