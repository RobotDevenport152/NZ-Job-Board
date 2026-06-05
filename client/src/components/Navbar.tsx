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
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/jobs" className="font-bold text-indigo-600 text-lg tracking-tight">
          NZ Job Board
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          <Link to="/jobs" className="text-gray-600 hover:text-gray-900 transition-colors">
            Browse Jobs
          </Link>

          {user ? (
            <>
              {user.role === 'candidate' && (
                <>
                  <Link to="/candidate/dashboard" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Dashboard
                  </Link>
                  <Link to="/candidate/profile" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Profile
                  </Link>
                </>
              )}
              {user.role === 'employer' && (
                <>
                  <Link to="/employer/dashboard" className="text-gray-600 hover:text-gray-900 transition-colors">
                    My Jobs
                  </Link>
                  <Link
                    to="/employer/jobs/new"
                    className="bg-indigo-600 text-white rounded-lg px-3 py-1.5 hover:bg-indigo-700 transition-colors font-medium"
                  >
                    Post a Job
                  </Link>
                </>
              )}
              <button
                onClick={handleLogout}
                className="text-gray-500 hover:text-gray-900 transition-colors"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 hover:text-gray-900 transition-colors">
                Log in
              </Link>
              <Link
                to="/register"
                className="bg-indigo-600 text-white rounded-lg px-3 py-1.5 hover:bg-indigo-700 transition-colors font-medium"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
