import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { JobSearchPage } from './pages/JobSearchPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { CandidateDashboardPage } from './pages/candidate/CandidateDashboardPage';
import { ProfileEditPage } from './pages/candidate/ProfileEditPage';
import { ApplicationHistoryPage } from './pages/candidate/ApplicationHistoryPage';
import { EmployerDashboardPage } from './pages/employer/EmployerDashboardPage';
import { JobPostingFormPage } from './pages/employer/JobPostingFormPage';
import { JobEditPage } from './pages/employer/JobEditPage';
import { JobApplicationsPage } from './pages/employer/JobApplicationsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            <Route path="/" element={<Navigate to="/jobs" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/jobs" element={<JobSearchPage />} />
            <Route path="/jobs/:id" element={<JobDetailPage />} />

            <Route
              path="/candidate/dashboard"
              element={<ProtectedRoute role="candidate"><CandidateDashboardPage /></ProtectedRoute>}
            />
            <Route
              path="/candidate/profile"
              element={<ProtectedRoute role="candidate"><ProfileEditPage /></ProtectedRoute>}
            />
            <Route
              path="/candidate/applications"
              element={<ProtectedRoute role="candidate"><ApplicationHistoryPage /></ProtectedRoute>}
            />

            <Route
              path="/employer/dashboard"
              element={<ProtectedRoute role="employer"><EmployerDashboardPage /></ProtectedRoute>}
            />
            <Route
              path="/employer/jobs/new"
              element={<ProtectedRoute role="employer"><JobPostingFormPage /></ProtectedRoute>}
            />
            <Route
              path="/employer/jobs/:id/edit"
              element={<ProtectedRoute role="employer"><JobEditPage /></ProtectedRoute>}
            />
            <Route
              path="/employer/jobs/:id/applications"
              element={<ProtectedRoute role="employer"><JobApplicationsPage /></ProtectedRoute>}
            />

            <Route path="*" element={<Navigate to="/jobs" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
