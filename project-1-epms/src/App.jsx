import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import AccessDenied from './pages/AccessDenied';
import Settings from './pages/Settings';

// Layouts
import ProtectedLayout from './components/ProtectedLayout';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminEmployeeCRUD from './pages/admin/EmployeeCRUD';
import AdminProjectCRUD from './pages/admin/ProjectCRUD';
import AdminAttendance from './pages/admin/Attendance';
import AdminReviews from './pages/admin/Reviews';

// Manager Pages
import ManagerDashboard from './pages/manager/Dashboard';
import ManagerProjects from './pages/manager/Projects';
import ManagerAttendance from './pages/manager/Attendance';
import ManagerReviews from './pages/manager/Reviews';

// Employee Pages
import EmployeeDashboard from './pages/employee/Dashboard';
import EmployeeAttendance from './pages/employee/Attendance';
import EmployeeReviews from './pages/employee/Reviews';

const App = () => {
  const { currentUser } = useAuth();

  // Root Catch-all redirector helper
  const getRootRedirect = () => {
    if (!currentUser) return <Navigate to="/login" replace />;
    
    if (currentUser.role === 'admin') return <Navigate to="/admin" replace />;
    if (currentUser.role === 'manager') return <Navigate to="/manager" replace />;
    return <Navigate to="/employee" replace />;
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={!currentUser ? <Login /> : getRootRedirect()} />
        <Route path="/signup" element={!currentUser ? <Signup /> : getRootRedirect()} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/access-denied" element={<AccessDenied />} />

        {/* Admin Dashboard Protected Group */}
        <Route element={<ProtectedLayout allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/employees" element={<AdminEmployeeCRUD />} />
          <Route path="/admin/projects" element={<AdminProjectCRUD />} />
          <Route path="/admin/attendance" element={<AdminAttendance />} />
          <Route path="/admin/reviews" element={<AdminReviews />} />
        </Route>

        {/* Manager Dashboard Protected Group */}
        <Route element={<ProtectedLayout allowedRoles={['manager']} />}>
          <Route path="/manager" element={<ManagerDashboard />} />
          <Route path="/manager/projects" element={<ManagerProjects />} />
          <Route path="/manager/attendance" element={<ManagerAttendance />} />
          <Route path="/manager/reviews" element={<ManagerReviews />} />
        </Route>

        {/* Employee Dashboard Protected Group */}
        <Route element={<ProtectedLayout allowedRoles={['employee']} />}>
          <Route path="/employee" element={<EmployeeDashboard />} />
          <Route path="/employee/attendance" element={<EmployeeAttendance />} />
          <Route path="/employee/reviews" element={<EmployeeReviews />} />
        </Route>

        {/* Shared Protected Pages (All logged-in users) */}
        <Route element={<ProtectedLayout allowedRoles={['admin', 'manager', 'employee']} />}>
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* Default / Fallbacks */}
        <Route path="/" element={getRootRedirect()} />
        <Route path="*" element={getRootRedirect()} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
