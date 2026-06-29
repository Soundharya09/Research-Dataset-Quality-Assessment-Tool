import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';

import DashboardLayout from './layouts/DashboardLayout';
import LandingPage from './pages/LandingPage';
import UploadPage from './pages/UploadPage';
import DashboardOverview from './pages/DashboardOverview';
import Profiling from './pages/Profiling';
import QualityScore from './pages/QualityScore';
import Issues from './pages/Issues';
import Reports from './pages/Reports';
import DriftAnalysis from './pages/DriftAnalysis';
import Recommendations from './pages/Recommendations';
import AdminOverview from './pages/admin/AdminOverview';
import UserManagement from './pages/admin/UserManagement';
import UserProfile from './pages/UserProfile';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Notifications from './pages/Notifications';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            <Route path="/app" element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route index element={<DashboardOverview />} />
                <Route path="upload" element={<UploadPage />} />
                <Route path="profiling" element={<Profiling />} />
                <Route path="quality" element={<QualityScore />} />
                <Route path="issues" element={<Issues />} />
                <Route path="drift" element={<DriftAnalysis />} />
                <Route path="recommendations" element={<Recommendations />} />
                <Route path="reports" element={<Reports />} />
                <Route path="profile" element={<UserProfile />} />
                <Route path="notifications" element={<Notifications />} />
              </Route>
            </Route>

            <Route path="/app/admin" element={<ProtectedRoute requireAdmin={true} />}>
              <Route element={<DashboardLayout />}>
                <Route index element={<AdminOverview />} />
                <Route path="users" element={<UserManagement />} />
              </Route>
            </Route>
          </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
