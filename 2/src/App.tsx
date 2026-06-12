import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import LeaveApply from '@/pages/LeaveApply';
import LeaveRecords from '@/pages/LeaveRecords';
import Approval from '@/pages/Approval';
import CalendarView from '@/pages/CalendarView';
import UserManagement from '@/pages/UserManagement';

function PrivateRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { token, user } = useAuthStore();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="leave/apply" element={<LeaveApply />} />
          <Route path="leave/records" element={<LeaveRecords />} />
          <Route
            path="approval"
            element={
              <PrivateRoute roles={['manager', 'hr']}>
                <Approval />
              </PrivateRoute>
            }
          />
          <Route path="calendar" element={<CalendarView />} />
          <Route
            path="users"
            element={
              <PrivateRoute roles={['hr']}>
                <UserManagement />
              </PrivateRoute>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}
