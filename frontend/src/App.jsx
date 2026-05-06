import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';
import Sidebar from './components/Sidebar';
import { LoadingSpinner } from './components/UIComponents';

import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import DashboardPage from './pages/DashboardPage';
import UserManagementPage from './pages/UserManagementPage';
import TimetableManagementPage from './pages/TimetableManagementPage';
import NewRequestPage from './pages/NewRequestPage';
import RequestsPage from './pages/RequestsPage';
import AnalyticsDashboardPage from './pages/AnalyticsDashboardPage';
import SettingsPage from './pages/SettingsPage';

function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.mustChangePassword) return <Navigate to="/change-password" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

function AppLayout() {
  const { dark } = useTheme();
  return (
    <div className="app-shell" style={{
      display: 'flex',
      minHeight: '100vh',
      background: dark ? '#020617' : '#f5f7fb',
    }}>
      <Sidebar />
      <main style={{
        flex: 1,
        minWidth: 0,
        overflowY: 'auto',
        height: '100vh',
      }}>
        {/* Spacer for mobile top bar */}
        <div className="mobile-main-spacer" />
        <div style={{ padding: '18px 14px 28px' }}>
          <div style={{ maxWidth: 1380, margin: '0 auto' }}>
            <Outlet />
          </div>
        </div>
        <style>{`
          .mobile-main-spacer { height: 56px; display: block; }
          @media (min-width: 640px) {
            .mobile-main-spacer + div { padding: 20px 18px 32px !important; }
          }
          @media (min-width: 1024px) {
            .mobile-main-spacer + div { padding: 24px 24px 34px !important; }
          }
          @media (min-width: 1024px) {
            .mobile-main-spacer { display: none; }
          }
        `}</style>
      </main>
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner />;

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={user && !user.mustChangePassword ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/signup" element={user ? <Navigate to="/dashboard" replace /> : <SignupPage />} />

      {/* Change password - requires auth but NOT full password check */}
      <Route path="/change-password" element={user ? <ChangePasswordPage /> : <Navigate to="/login" replace />} />

      {/* Protected routes inside layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Requests - all authenticated users */}
          <Route path="/requests" element={<RequestsPage />} />
          <Route path="/my-requests" element={<RequestsPage />} />
          <Route path="/new-request" element={
            <ProtectedRouteInline roles={['STUDENT']}>
              <NewRequestPage />
            </ProtectedRouteInline>
          } />

          {/* Admin routes */}
          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="/users" element={<UserManagementPage />} />
          </Route>

          {/* Admin / HOD routes */}
          <Route element={<ProtectedRoute roles={['ADMIN', 'HOD']} />}>
            <Route path="/timetable" element={<TimetableManagementPage />} />
          </Route>

          {/* Analytics - Admin, HOD, Coordinator */}
          <Route element={<ProtectedRoute roles={['ADMIN', 'HOD', 'FACULTY_COORDINATOR']} />}>
            <Route path="/analytics" element={<AnalyticsDashboardPage />} />
          </Route>

          {/* Settings */}
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}

function ProtectedRouteInline({ roles, children }) {
  const { user } = useAuth();
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return children;
}
