import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FolderKanban, 
  Clock, 
  Star, 
  CheckCircle2, 
  AlertTriangle,
  XCircle,
  Loader2,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { 
  getAllUsers, 
  getAllProjects, 
  getAllAttendance, 
  getAllReviews,
  getTodayDateString
} from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const ManagerDashboard = () => {
  const { currentUser } = useAuth();
  const { error: toastError } = useToast();

  const [teamMembers, setTeamMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const [allUsers, allProjects, allAttendance, allReviews] = await Promise.all([
          getAllUsers(),
          getAllProjects(),
          getAllAttendance(),
          getAllReviews()
        ]);

        // Filter direct reports
        const team = allUsers.filter(u => u.manager_id === currentUser.uid);
        setTeamMembers(team);

        // Filter projects managed by this manager
        const managedProjects = allProjects.filter(p => p.manager_id === currentUser.uid);
        setProjects(managedProjects);

        // Filter attendance for today for team members
        const todayStr = getTodayDateString();
        const teamUids = team.map(t => t.uid);
        const teamAttendanceToday = allAttendance.filter(
          a => a.date === todayStr && teamUids.includes(a.employee_id)
        );
        setAttendance(teamAttendanceToday);

        // Filter reviews submitted by this manager
        const submittedReviews = allReviews.filter(r => r.manager_id === currentUser.uid);
        setReviews(submittedReviews);

      } catch (error) {
        console.error(error);
        toastError('Failed to load team analytics.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  // Attendance metrics calculation
  const totalTeamCount = teamMembers.length;
  const presentCount = attendance.filter(a => a.status === 'present').length;
  const incompleteCount = attendance.filter(a => a.status === 'incomplete').length;
  const checkedInCount = presentCount + incompleteCount;
  const attendanceRate = totalTeamCount > 0 
    ? Math.round((checkedInCount / totalTeamCount) * 100)
    : 100;

  // Format shift times helper
  const formatTime = (isoString) => {
    if (!isoString) return '---';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Header Info */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Team Overview</h1>
        <p className="text-sm text-slate-400">Welcome, manager <strong className="text-white">{currentUser.name}</strong>. Monitor direct reports performance.</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Team Headcount */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Direct Reports</span>
            <Users className="h-5 w-5 text-blue-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{totalTeamCount}</h3>
            <p className="text-xs text-slate-500 mt-1">Assigned staff members</p>
          </div>
        </div>

        {/* Managed Projects */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Managed Projects</span>
            <FolderKanban className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{projects.length}</h3>
            <p className="text-xs text-slate-500 mt-1">Projects under management</p>
          </div>
        </div>

        {/* Today Team Attendance */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Team Attendance</span>
            <Clock className="h-5 w-5 text-amber-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{attendanceRate}%</h3>
            <p className="text-xs text-slate-500 mt-1">{checkedInCount} / {totalTeamCount} clocked in today</p>
          </div>
        </div>

        {/* Total Reviews Submitted */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Reviews Submitted</span>
            <Star className="h-5 w-5 text-purple-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{reviews.length}</h3>
            <p className="text-xs text-slate-500 mt-1">Total team evaluations logged</p>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Attendance Table */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-850">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              <span>Today's Team Attendance Status</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">Date: {getTodayDateString()}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="text-xs uppercase tracking-wider text-slate-500 bg-slate-950/40">
                <tr>
                  <th className="px-6 py-3">Employee</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Check-In</th>
                  <th className="px-6 py-3">Check-Out</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {teamMembers.map((member) => {
                  const record = attendance.find(a => a.employee_id === member.uid);
                  return (
                    <tr key={member.uid} className="hover:bg-slate-850/30 transition">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <img
                          src={member.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                          alt={member.name}
                          className="h-8 w-8 rounded-full border border-slate-700 object-cover"
                        />
                        <div>
                          <p className="font-semibold text-white leading-tight">{member.name}</p>
                          <p className="text-[10px] text-slate-500">{member.designation}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">{member.department}</td>
                      <td className="px-6 py-4 font-mono text-xs">{record ? formatTime(record.check_in) : '---'}</td>
                      <td className="px-6 py-4 font-mono text-xs">{record ? formatTime(record.check_out) : '---'}</td>
                      <td className="px-6 py-4">
                        {!record ? (
                          <span className="inline-flex items-center gap-1 text-xs text-red-400 bg-red-950/20 border border-red-900/50 px-2.5 py-0.5 rounded-full font-medium">
                            <XCircle className="h-3 w-3" />
                            <span>Absent</span>
                          </span>
                        ) : record.status === 'present' ? (
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-400 bg-emerald-950/20 border border-emerald-900/50 px-2.5 py-0.5 rounded-full font-medium">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Present</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-400 bg-amber-950/20 border border-amber-900/50 px-2.5 py-0.5 rounded-full font-medium">
                            <AlertTriangle className="h-3 w-3 animate-pulse" />
                            <span>Active Shift</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {teamMembers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-sm text-slate-500">
                      You do not have any registered team reports assigned.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;
