import { useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';

import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';

import Dashboard from './pages/Dashboard.jsx';
import Home from './pages/Home.jsx';
import JobDetails from './pages/JobDetails.jsx';
import JobList from './pages/JobList.jsx';
import Login from './pages/Login.jsx';
import MyApplications from './pages/MyApplications.jsx';
import Applicants from './pages/Applicants.jsx';
import Profile from './pages/Profile.jsx';
import Register from './pages/Register.jsx';

import CompanyDashboard from './pages/company/CompanyDashboard.jsx';
import PostJob from './pages/company/PostJob.jsx';
import MyJobs from './pages/company/MyJobs.jsx';
import EditJob from './pages/company/EditJob.jsx';
import CompanyApplicants from './pages/company/CompanyApplicants.jsx';
import Companies from './pages/company/companies.jsx';

import { clearSession, getStoredUser } from './services/api.js';

function ProtectedRoute({ user, children }) {
  return user ? children : <Navigate replace to="/login" />;
}

function AdminProtectedRoute({ user, children }) {
  if (!user) return <Navigate replace to="/login" />;
  return user.is_staff ? children : <Navigate replace to="/" />;
}

function AppLayout() {
  const [user, setUser] = useState(getStoredUser);
  const navigate = useNavigate();

  function handleLogout() {
    clearSession();
    setUser(null);
    navigate('/');
  }

  return (
    <div className="app-shell">
      <Navbar user={user} onLogout={handleLogout} />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<JobList />} />
        <Route path="/jobs/:id" element={<JobDetails />} />

        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user}>
              <Dashboard user={user} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/applications"
          element={
            <ProtectedRoute user={user}>
              <MyApplications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute user={user}>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/applicants"
          element={
            <AdminProtectedRoute user={user}>
              <Applicants />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/company-dashboard"
          element={
            <ProtectedRoute user={user}>
              <CompanyDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/company/post-job"
          element={
            <ProtectedRoute user={user}>
              <PostJob />
            </ProtectedRoute>
          }
        />

        <Route
          path="/company/my-jobs"
          element={
            <ProtectedRoute user={user}>
              <MyJobs />
            </ProtectedRoute>
          }
        />

        <Route
          path="/company/edit-job/:id"
          element={
            <ProtectedRoute user={user}>
              <EditJob />
            </ProtectedRoute>
          }
        />

        <Route
          path="/company/applicants"
          element={
            <ProtectedRoute user={user}>
              <CompanyApplicants />
            </ProtectedRoute>
          }
        />

        <Route path="/companies" element={<Companies />} />

        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
