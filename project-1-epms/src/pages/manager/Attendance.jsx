import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  Users, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Loader2 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { 
  getAllUsers, 
  getEmployeeAttendance, 
  getTodayDateString 
} from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const ManagerAttendance = () => {
  const { currentUser } = useAuth();
  const { error: toastError } = useToast();

  const [teamMembers, setTeamMembers] = useState([]);
  const [selectedMember, setSelectedMember] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);

  // Calendar parameters
  const [currentDate, setCurrentDate] = useState(new Date());

  // 1. Fetch team members
  useEffect(() => {
    if (!currentUser) return;
    const fetchTeam = async () => {
      try {
        setLoading(true);
        const allUsers = await getAllUsers();
        const team = allUsers.filter(u => u.manager_id === currentUser.uid);
        setTeamMembers(team);
        if (team.length > 0) {
          setSelectedMember(team[0]);
        }
      } catch (error) {
        console.error(error);
        toastError('Failed to load team members.');
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, [currentUser]);

  // 2. Fetch selected member attendance when selection changes
  useEffect(() => {
    if (!selectedMember) return;
    const fetchAttendanceLogs = async () => {
      try {
        setLogsLoading(true);
        const logs = await getEmployeeAttendance(selectedMember.uid);
        setAttendance(logs);
      } catch (error) {
        console.error(error);
        toastError(`Failed to load attendance logs for ${selectedMember.name}.`);
      } finally {
        setLogsLoading(false);
      }
    };
    fetchAttendanceLogs();
  }, [selectedMember]);

  const handleMemberChange = (e) => {
    const member = teamMembers.find(t => t.uid === e.target.value);
    if (member) setSelectedMember(member);
  };

  const changeMonth = (offset) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  // Build Monthly Calendar Grid for Selected Member
  const renderCalendarDays = () => {
    if (!selectedMember) return null;

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const calendarCells = [];

    // Empty cells before the 1st
    for (let i = 0; i < firstDayIndex; i++) {
      calendarCells.push(<div key={`empty-${i}`} className="h-10 md:h-12 bg-slate-950/20 border border-slate-900 rounded-lg"></div>);
    }

    const todayStr = getTodayDateString();
    const joiningDate = selectedMember.joining_date;

    for (let day = 1; day <= totalDays; day++) {
      const dayDate = new Date(year, month, day);
      const yearStr = dayDate.getFullYear();
      const monthStr = String(dayDate.getMonth() + 1).padStart(2, '0');
      const dateStr = `${yearStr}-${monthStr}-${String(day).padStart(2, '0')}`;

      const record = attendance.find(a => a.date === dateStr);
      const isPastDate = dayDate < new Date(todayStr);
      const isWeekend = dayDate.getDay() === 0 || dayDate.getDay() === 6;
      const hasJoined = dayDate >= new Date(joiningDate);

      let style = 'bg-slate-900 border-slate-800 text-slate-400';
      let statusDot = '';

      if (dateStr === todayStr) {
        if (record) {
          if (record.status === 'present') {
            style = 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60 font-semibold';
            statusDot = 'bg-emerald-500';
          } else {
            style = 'bg-amber-950/40 text-amber-400 border-amber-800/60 font-semibold';
            statusDot = 'bg-amber-500';
          }
        } else {
          style = 'bg-slate-900 border-slate-700 text-slate-500';
        }
      } else if (record) {
        if (record.status === 'present') {
          style = 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50';
          statusDot = 'bg-emerald-500';
        } else if (record.status === 'incomplete') {
          style = 'bg-amber-950/40 text-amber-400 border-amber-900/50';
          statusDot = 'bg-amber-500';
        }
      } else if (isPastDate && hasJoined && !isWeekend) {
        style = 'bg-red-950/40 text-red-400 border-red-900/50';
        statusDot = 'bg-red-500';
      }

      calendarCells.push(
        <div
          key={`day-${day}`}
          className={`h-10 md:h-12 border rounded-lg flex flex-col justify-between p-1 text-xs transition hover:bg-slate-850 cursor-default ${style}`}
          title={record ? `Logged Status: ${record.status}` : isPastDate && !isWeekend && hasJoined ? 'Absent' : 'Rest Day'}
        >
          <span className="self-end font-semibold">{day}</span>
          {statusDot && <span className={`h-1.5 w-1.5 rounded-full ${statusDot} self-start ml-1 mb-1`} />}
        </div>
      );
    }

    return calendarCells;
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  // Calculate stats for current selected month
  const getMonthStats = () => {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    
    const monthLogs = attendance.filter(a => {
      const logDate = new Date(a.date);
      return logDate.getMonth() === month && logDate.getFullYear() === year;
    });

    const present = monthLogs.filter(l => l.status === 'present').length;
    const incomplete = monthLogs.filter(l => l.status === 'incomplete').length;
    
    // Calculate absent days (estimate: weekdays in past month after joining)
    let absent = 0;
    const todayStr = getTodayDateString();
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
    
    for (let day = 1; day <= totalDaysInMonth; day++) {
      const d = new Date(year, month, day);
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      const isPast = d < new Date(todayStr);
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const hasLog = monthLogs.some(l => l.date === dateStr);
      const hasJoined = d >= new Date(selectedMember?.joining_date);

      if (isPast && !isWeekend && hasJoined && !hasLog) {
        absent++;
      }
    }

    return { present, incomplete, absent };
  };

  const monthStats = getMonthStats();

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <CalendarIcon className="h-6 w-6 text-blue-500" />
          <span>Team Attendance Logs</span>
        </h1>
        <p className="text-sm text-slate-400">Track and review monthly attendance sheets for your team members.</p>
      </div>

      {teamMembers.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center shadow-lg">
          <p className="text-slate-500 text-sm">You do not have any registered team reports assigned.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Select Member Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-4 shadow-md">
            <div className="flex items-center gap-2 text-sm text-slate-350">
              <Users className="h-5 w-5 text-blue-500" />
              <span className="font-semibold">Select Employee:</span>
            </div>
            
            <select
              value={selectedMember?.uid || ''}
              onChange={handleMemberChange}
              className="block w-full sm:w-64 rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
            >
              {teamMembers.map((member) => (
                <option key={member.uid} value={member.uid}>
                  {member.name} ({member.designation})
                </option>
              ))}
            </select>

            {selectedMember && (
              <div className="sm:ml-auto flex items-center gap-3 text-xs text-slate-400">
                <img
                  src={selectedMember.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                  alt={selectedMember.name}
                  className="h-8 w-8 rounded-full object-cover border border-slate-700"
                />
                <div>
                  <p className="font-semibold text-slate-200">{selectedMember.name}</p>
                  <p className="text-[10px] text-slate-500">Joined: {selectedMember.joining_date}</p>
                </div>
              </div>
            )}
          </div>

          {/* Calendar Grid & Summary Split */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Calendar Widget */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
              {/* Calendar Controls */}
              <div className="flex justify-between items-center">
                <h3 className="text-md font-bold text-white uppercase tracking-wider">
                  {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h3>
                <div className="flex gap-2">
                  <button 
                    onClick={() => changeMonth(-1)} 
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg transition cursor-pointer"
                  >
                    Previous
                  </button>
                  <button 
                    onClick={() => changeMonth(1)} 
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg transition cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>

              {/* Grid */}
              {logsLoading ? (
                <div className="h-64 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
                </div>
              ) : (
                <div>
                  <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                    <span>Sun</span>
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                  </div>
                  <div className="grid grid-cols-7 gap-2">
                    {renderCalendarDays()}
                  </div>
                </div>
              )}

              {/* Legend */}
              <div className="flex flex-wrap gap-4 pt-4 border-t border-slate-850 text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-emerald-500" />
                  <span>Present</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-amber-500" />
                  <span>Incomplete Shift</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-red-500" />
                  <span>Absent</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-slate-700" />
                  <span>Rest / Unlogged</span>
                </div>
              </div>
            </div>

            {/* Monthly Stats Column */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                Monthly Tallies ({currentDate.toLocaleString('default', { month: 'short' })})
              </h3>
              
              <div className="space-y-4 pt-2">
                {/* Present Metric */}
                <div className="p-4 bg-emerald-950/20 border border-emerald-900/40 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider">Days Present</p>
                    <p className="text-2xl font-bold text-white mt-1">{monthStats.present}</p>
                  </div>
                  <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                </div>

                {/* Incomplete Metric */}
                <div className="p-4 bg-amber-950/20 border border-amber-900/40 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">Incomplete Logs</p>
                    <p className="text-2xl font-bold text-white mt-1">{monthStats.incomplete}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-amber-400" />
                </div>

                {/* Absent Metric */}
                <div className="p-4 bg-red-950/20 border border-red-900/40 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-xs text-red-400 font-semibold uppercase tracking-wider">Days Absent</p>
                    <p className="text-2xl font-bold text-white mt-1">{monthStats.absent}</p>
                  </div>
                  <XCircle className="h-8 w-8 text-red-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerAttendance;
