import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FolderKanban, 
  Clock, 
  Star, 
  Loader2,
  TrendingUp,
  PieChart as PieIcon,
  BarChart as BarIcon
} from 'lucide-react';
import { 
  getAllUsers, 
  getAllProjects, 
  getAllAttendance, 
  getAllReviews,
  getTodayDateString 
} from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const AdminDashboard = () => {
  const { error: toastError } = useToast();

  const [usersCount, setUsersCount] = useState(0);
  const [projectsCount, setProjectsCount] = useState(0);
  const [attendanceRate, setAttendanceRate] = useState(100);
  const [reviewsCount, setReviewsCount] = useState(0);

  // Chart datasets
  const [deptData, setDeptData] = useState([]);
  const [statusData, setStatusData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const [allUsers, allProjects, allAttendance, allReviews] = await Promise.all([
          getAllUsers(),
          getAllProjects(),
          getAllAttendance(),
          getAllReviews()
        ]);

        // 1. Core Card Stats
        setUsersCount(allUsers.length);
        setProjectsCount(allProjects.length);
        setReviewsCount(allReviews.length);

        const todayStr = getTodayDateString();
        const loggedToday = allAttendance.filter(a => a.date === todayStr);
        const presentCount = loggedToday.filter(a => a.status === 'present' || a.status === 'incomplete').length;
        const rate = allUsers.length > 0 
          ? Math.round((presentCount / allUsers.length) * 100) 
          : 100;
        setAttendanceRate(rate);

        // 2. Department Distribution
        const depts = {};
        allUsers.forEach(u => {
          const dept = u.department || 'Unassigned';
          depts[dept] = (depts[dept] || 0) + 1;
        });
        const totalUsers = allUsers.length || 1;
        const formattedDeptData = Object.keys(depts).map(name => ({
          name,
          count: depts[name],
          percentage: Math.round((depts[name] / totalUsers) * 100)
        }));
        setDeptData(formattedDeptData);

        // 3. Project Status Count
        const statuses = {
          'not_started': 0,
          'in_progress': 0,
          'completed': 0,
          'on_hold': 0
        };
        allProjects.forEach(p => {
          if (statuses[p.status] !== undefined) {
            statuses[p.status]++;
          }
        });
        const formattedStatusData = [
          { name: 'Not Started', count: statuses.not_started, fill: '#64748b' },
          { name: 'In Progress', count: statuses.in_progress, fill: '#3b82f6' },
          { name: 'Completed', count: statuses.completed, fill: '#10b981' },
          { name: 'On Hold', count: statuses.on_hold, fill: '#f59e0b' }
        ];
        setStatusData(formattedStatusData);

      } catch (error) {
        console.error(error);
        if (toastError) toastError('Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  // Color theme list for department rows
  const COLORS = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500', 'bg-pink-500', 'bg-red-500'];

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">System Administration</h1>
        <p className="text-sm text-slate-400">Welcome, Administrator. Monitor organizational statistics and manage CRUD directories.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Users */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Headcount</span>
            <Users className="h-5 w-5 text-blue-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{usersCount}</h3>
            <p className="text-xs text-slate-500 mt-1">Active registered staff</p>
          </div>
        </div>

        {/* Projects */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Projects</span>
            <FolderKanban className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{projectsCount}</h3>
            <p className="text-xs text-slate-500 mt-1">Initiatives across all groups</p>
          </div>
        </div>

        {/* Attendance */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Org Attendance Rate</span>
            <Clock className="h-5 w-5 text-amber-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{attendanceRate}%</h3>
            <p className="text-xs text-slate-500 mt-1">Percent checked in today</p>
          </div>
        </div>

        {/* Reviews */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Evaluations Logged</span>
            <Star className="h-5 w-5 text-purple-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{reviewsCount}</h3>
            <p className="text-xs text-slate-500 mt-1">Total score reviews written</p>
          </div>
        </div>
      </div>

      {/* Visual Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Dept Headcount Distribution Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-850 pb-3">
            <PieIcon className="h-5 w-5 text-blue-500" />
            <span>Staff Department Distribution</span>
          </h2>
          <div className="space-y-4 min-h-64 flex flex-col justify-center">
            {deptData.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-20">No data available.</p>
            ) : (
              <div className="space-y-3">
                {deptData.map((dept, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-350">
                      <span>{dept.name} ({dept.count} staff)</span>
                      <span>{dept.percentage}%</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                      <div 
                        style={{ width: `${dept.percentage}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${COLORS[index % COLORS.length]}`} 
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Project Status Bar Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-850 pb-3">
            <BarIcon className="h-5 w-5 text-blue-500" />
            <span>Project Status Counts</span>
          </h2>
          <div className="min-h-64 flex flex-col justify-end">
            <div className="flex items-end justify-between h-48 pt-4 px-2">
              {statusData.map((data, index) => {
                const maxCount = Math.max(...statusData.map(d => d.count), 1);
                const heightPercent = `${(data.count / maxCount) * 100}%`;
                return (
                  <div key={index} className="flex flex-col items-center flex-1 group relative mx-2">
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 border border-slate-800 text-white text-[10px] rounded px-2 py-1 pointer-events-none z-10 font-bold">
                      {data.count} projects
                    </div>
                    {/* Bar */}
                    <div 
                      style={{ height: heightPercent, backgroundColor: data.fill }}
                      className="w-12 rounded-t-lg transition-all duration-500 ease-out hover:brightness-125 min-h-[4px]"
                    />
                    {/* Label */}
                    <span className="text-[10px] text-slate-400 mt-2 text-center font-semibold truncate w-full">{data.name}</span>
                    <span className="text-xs text-white font-bold font-mono mt-0.5">{data.count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
