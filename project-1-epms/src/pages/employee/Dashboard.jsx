import React, { useState, useEffect } from 'react';
import { 
  Star, 
  FolderKanban, 
  Clock, 
  Calendar, 
  TrendingUp, 
  Award,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { 
  getEmployeeReviews, 
  getEmployeeAttendance, 
  getAllProjects, 
  checkInEmployee, 
  checkOutEmployee,
  getTodayDateString
} from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const EmployeeDashboard = () => {
  const { currentUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [reviews, setReviews] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Attendance actions state
  const [todayRecord, setTodayRecord] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!currentUser) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const [userReviews, userAttendance, allProjects] = await Promise.all([
          getEmployeeReviews(currentUser.uid),
          getEmployeeAttendance(currentUser.uid),
          getAllProjects()
        ]);

        setReviews(userReviews);
        setAttendance(userAttendance);
        
        // Filter projects assigned to this user
        const assignedProjects = allProjects.filter(p => p.members?.includes(currentUser.uid));
        setProjects(assignedProjects);

        // Find today's checkin log
        const todayStr = getTodayDateString();
        const todayLog = userAttendance.find(a => a.date === todayStr);
        setTodayRecord(todayLog || null);
      } catch (error) {
        console.error(error);
        toastError('Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser]);

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      const record = await checkInEmployee(currentUser.uid);
      setTodayRecord(record);
      setAttendance(prev => [...prev, record]);
      success('Successfully clocked in for today!');
    } catch (error) {
      console.error(error);
      toastError('Failed to check in.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    try {
      const record = await checkOutEmployee(currentUser.uid);
      setTodayRecord(record);
      setAttendance(prev => prev.map(a => a.id === record.id ? record : a));
      success('Successfully clocked out! Have a great evening!');
    } catch (error) {
      console.error(error);
      toastError('Failed to check out.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  // Calculate Metrics
  const score = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + (r.overall_rating || 0), 0) / reviews.length).toFixed(1)
    : 'N/A';

  const presentDays = attendance.filter(a => a.status === 'present').length;
  const attendanceRate = attendance.length > 0
    ? Math.round((presentDays / attendance.length) * 100)
    : 100;

  const getCheckInStatusText = () => {
    if (!todayRecord) return 'Not Checked In';
    if (todayRecord.check_out) return 'Shift Completed';
    return 'Active Shift';
  };

  const statusColors = {
    'not_started': 'bg-slate-800 text-slate-400 border-slate-700',
    'in_progress': 'bg-blue-950/40 text-blue-400 border-blue-900/50',
    'completed': 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50',
    'on_hold': 'bg-amber-950/40 text-amber-400 border-amber-900/50'
  };

  const priorityColors = {
    'low': 'text-slate-400',
    'medium': 'text-blue-400',
    'high': 'text-amber-400',
    'critical': 'text-red-400 font-semibold'
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-slate-400">Welcome back, <strong className="text-white">{currentUser.name}</strong>. Let's see your metrics.</p>
        </div>

        {/* Live Attendance Clock Action */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-4 shadow-md max-w-sm">
          <div className="p-3 bg-blue-600/10 rounded-xl text-blue-400">
            <Clock className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Attendance Status</p>
            <p className="text-sm text-slate-200 font-bold">{getCheckInStatusText()}</p>
          </div>
          <div className="ml-auto">
            {!todayRecord ? (
              <button
                onClick={handleCheckIn}
                disabled={actionLoading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-semibold text-white cursor-pointer transition disabled:opacity-50"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Check In'}
              </button>
            ) : !todayRecord.check_out ? (
              <button
                onClick={handleCheckOut}
                disabled={actionLoading}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-500 rounded-xl text-xs font-semibold text-white cursor-pointer transition disabled:opacity-50"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Check Out'}
              </button>
            ) : (
              <button
                disabled
                className="px-4 py-2 bg-slate-800 rounded-xl text-xs font-semibold text-slate-500 cursor-not-allowed"
              >
                Done
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Performance Score */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Overall Review Rating</span>
            <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{score}</h3>
            <p className="text-xs text-slate-500 mt-1">Scale of 1.0 to 5.0 stars</p>
          </div>
        </div>

        {/* Assigned Projects */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">My Active Projects</span>
            <FolderKanban className="h-5 w-5 text-blue-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{projects.length}</h3>
            <p className="text-xs text-slate-500 mt-1">Assigned tasks and groups</p>
          </div>
        </div>

        {/* Attendance Rate */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Attendance Rate</span>
            <TrendingUp className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{attendanceRate}%</h3>
            <p className="text-xs text-slate-500 mt-1">Overall present vs logged ratio</p>
          </div>
        </div>

        {/* Next Review Period */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Next Evaluation</span>
            <Calendar className="h-5 w-5 text-purple-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-xl font-bold text-white">Q2 2026</h3>
            <p className="text-xs text-slate-500 mt-1">Scheduled for June 30, 2026</p>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Projects Assigned Panel */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FolderKanban className="h-5 w-5 text-blue-500" />
            <span>Assigned Projects</span>
          </h2>
          <div className="space-y-4">
            {projects.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">You are not currently assigned to any active projects.</p>
            ) : (
              projects.map(project => (
                <div key={project.id} className="border border-slate-850 p-4 rounded-xl space-y-2 hover:border-slate-800 transition">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-white">{project.name}</h3>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${statusColors[project.status]}`}>
                      {project.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">{project.desc}</p>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 pt-2 border-t border-slate-850">
                    <span>Deadline: {project.end_date}</span>
                    <span>Priority: <span className={priorityColors[project.priority]}>{project.priority}</span></span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Latest Performance Rating Comment Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            <span>Manager Feedback</span>
          </h2>
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No reviews submitted yet by your manager.</p>
            ) : (
              (() => {
                const latestReview = [...reviews].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
                return (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider bg-slate-850 px-2 py-0.5 rounded">
                        {latestReview.period}
                      </span>
                      <div className="flex items-center gap-1 text-amber-400 text-sm font-semibold">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        <span>{latestReview.overall_rating.toFixed(1)}</span>
                      </div>
                    </div>
                    
                    <blockquote className="border-l-2 border-blue-500 pl-4 py-1 italic text-xs text-slate-300 leading-relaxed">
                      "{latestReview.comments}"
                    </blockquote>
                    
                    <div className="pt-2 text-[10px] text-slate-500 flex justify-between">
                      <span>Submitted on: {new Date(latestReview.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
