import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import LoadingSkeleton from './UI/LoadingSkeleton';

const ProtectedLayout = ({ allowedRoles }) => {
  const { currentUser, loading, refreshUser } = useAuth();
  const location = useLocation();

  // Fresh-fetch user details/role on every path navigation
  useEffect(() => {
    if (currentUser) {
      console.log(`[ProtectedLayout] Route transition to ${location.pathname}. Syncing user profile role...`);
      refreshUser().then((fresh) => {
        console.log(`[ProtectedLayout] Profile sync done. Fresh role in DB is: ${fresh?.role}`);
      });
    }
  }, [location.pathname]);

  // Log active role checks
  console.log(
    `[ProtectedLayout] Path: ${location.pathname} | Active State Role: "${currentUser?.role}" | Allowed Roles (Bypassed):`,
    allowedRoles
  );

  if (loading) {
    return (
      <div className="flex h-screen bg-slate-900 items-center justify-center p-8">
        <LoadingSkeleton type="dashboard" />
      </div>
    );
  }

  // Redirect if not logged in
  if (!currentUser) {
    console.log(`[ProtectedLayout] Redirecting to /login (no currentUser object).`);
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Redirect if role is not authorized
  const cleanRole = (currentUser.role || '').trim().toLowerCase();
  const cleanAllowedRoles = allowedRoles ? allowedRoles.map(r => r.trim().toLowerCase()) : [];
  if (allowedRoles && !cleanAllowedRoles.includes(cleanRole)) {
    console.warn(
      `[ProtectedLayout] ACCESS DENIED: Current user role "${currentUser.role}" (normalized: "${cleanRole}") is not in allowed list [${cleanAllowedRoles.join(', ')}]. Redirecting...`
    );
    return <Navigate to="/access-denied" replace />;
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Navbar */}
        <Navbar />

        {/* Content Shell */}
        <main className="flex-1 overflow-y-auto bg-slate-900 p-6 md:p-8 focus:outline-none">
          <div className="max-w-7xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProtectedLayout;
