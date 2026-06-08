import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Briefcase, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/UI/Toast';

const Login = () => {
  const { login, isDemoMode } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErr('Please fill in all fields.');
      return;
    }

    setErr('');
    setLoading(true);

    try {
      const user = await login(email, password);
      success(`Welcome back, ${user.name}!`);
      // Redirect based on role
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'manager') navigate('/manager');
      else navigate('/employee');
    } catch (error) {
      console.error(error);
      setErr(error.message || 'Failed to log in.');
      toastError(error.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  // Helper for demo quick logins
  const handleQuickLogin = async (demoEmail) => {
    setLoading(true);
    setErr('');
    try {
      const user = await login(demoEmail, 'password');
      success(`Demo Login: Authenticated as ${user.name}`);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'manager') navigate('/manager');
      else navigate('/employee');
    } catch (error) {
      setErr(error.message);
      toastError('Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 sm:px-6 lg:px-8 font-sans">
      <div className="w-full max-w-md space-y-8">
        {/* Header Logo */}
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-xl shadow-blue-500/20">
            <Briefcase className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-white tracking-tight">EPMS Portal</h2>
          <p className="mt-2 text-sm text-slate-400">
            Employee Performance Management System
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl shadow-black/80">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {err && (
              <div className="p-3 bg-red-950/40 border border-red-800/40 rounded-xl text-sm text-red-400 font-medium">
                {err}
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1">
              <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Email Address
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-3 pl-10 pr-3 text-slate-200 placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-blue-500 hover:text-blue-400"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative rounded-xl shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Lock className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-3 pl-10 pr-3 text-slate-200 placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full justify-center items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Signup Redirect */}
          <div className="mt-6 text-center text-sm">
            <span className="text-slate-400">New to the platform? </span>
            <Link to="/signup" className="font-semibold text-blue-500 hover:text-blue-400">
              Create an account
            </Link>
          </div>
        </div>

        {/* Demo Quick Logins Panel */}
        {isDemoMode && (
          <div className="bg-slate-900/60 border border-slate-800/60 rounded-2xl p-6 space-y-4">
            <p className="text-center text-xs font-semibold text-slate-400 uppercase tracking-widest">
              Demo Mode Quick Logins
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleQuickLogin('admin@epms.com')}
                disabled={loading}
                className="px-2 py-2 text-xs font-semibold text-center rounded-xl bg-red-950/30 border border-red-800/30 text-red-400 hover:bg-red-950/50 transition cursor-pointer"
              >
                Sarah (Admin)
              </button>
              <button
                onClick={() => handleQuickLogin('marcus@epms.com')}
                disabled={loading}
                className="px-2 py-2 text-xs font-semibold text-center rounded-xl bg-amber-950/30 border border-amber-800/30 text-amber-400 hover:bg-amber-950/50 transition cursor-pointer"
              >
                Marcus (Manager)
              </button>
              <button
                onClick={() => handleQuickLogin('david@epms.com')}
                disabled={loading}
                className="px-2 py-2 text-xs font-semibold text-center rounded-xl bg-blue-950/30 border border-blue-800/30 text-blue-400 hover:bg-blue-950/50 transition cursor-pointer"
              >
                David (Employee)
              </button>
            </div>
            <p className="text-center text-[10px] text-slate-500">
              All demo passwords are "password".
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
