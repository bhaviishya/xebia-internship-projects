import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AccessDenied = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    // Redirect to respective role dashboards
    if (currentUser.role === 'admin') navigate('/admin');
    else if (currentUser.role === 'manager') navigate('/manager');
    else navigate('/employee');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center font-sans">
      <div className="max-w-md space-y-6">
        {/* Shield Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-red-950/40 border border-red-800/40 text-red-500 shadow-xl shadow-red-900/10">
          <ShieldAlert className="h-10 w-10 animate-bounce" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Access Denied</h1>
          <p className="text-sm text-slate-400">
            You do not have the required permissions to view this page. Restricted area.
          </p>
        </div>

        {/* Go Back button */}
        <button
          onClick={handleGoBack}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-slate-850 hover:text-blue-400 transition cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Dashboard</span>
        </button>
      </div>
    </div>
  );
};

export default AccessDenied;
