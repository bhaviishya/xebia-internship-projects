import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { 
  getEmployeeAttendance, 
  checkInEmployee, 
  checkOutEmployee,
  getTodayDateString
} from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const EmployeeAttendance = () => {
  const { currentUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [todayRecord, setTodayRecord] = useState(null);

  // Calendar construction states
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    if (!currentUser) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const logs = await getEmployeeAttendance(currentUser.uid);
        setAttendance(logs);

        // Find today's checkin log
        const todayStr = getTodayDateString();
        const todayLog = logs.find(l => l.date === todayStr);
        setTodayRecord(todayLog || null);
      } catch (error) {
        console.error(error);
        toastError('Failed to load attendance logs.');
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
      success('Successfully checked in!');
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
      success('Successfully checked out!');
    } catch (error) {
      console.error(error);
      toastError('Failed to check out.');
    } finally {
      setActionLoading(false);
    }
  };

  // Build Monthly Calendar Grid
  const renderCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth(); // 0-indexed

    // Start day of week of first day of month
    const firstDayIndex = new Date(year, month, 1).getDay();
    // Total days in current month
    const totalDays = new Date(year, month + 1, 0).getDate();

    const calendarCells = [];

    // Empty cells before the 1st of the month
    for (let i = 0; i < firstDayIndex; i++) {
      calendarCells.push(<div key={`empty-${i}`} className="h-10 md:h-12 bg-slate-950/20 border border-slate-900 rounded-lg"></div>);
    }

    const todayStr = getTodayDateString();
    const joiningDate = currentUser.joining_date;

    // Fill days
    for (let day = 1; day <= totalDays; day++) {
      const dayDate = new Date(year, month, day);
      const yearStr = dayDate.getFullYear();
      const monthStr = String(dayDate.getMonth() + 1).padStart(2, '0');
      const dateStr = `${yearStr}-${monthStr}-${String(day).padStart(2, '0')}`;
      
      const record = attendance.find(a => a.date === dateStr);
      const isPastDate = dayDate < new Date(todayStr);
      const isWeekend = dayDate.getDay() === 0 || dayDate.getDay() === 6; // Sun/Sat
      const hasJoined = dayDate >= new Date(joiningDate);

      let style = 'bg-slate-900 border-slate-800 text-slate-400';
      let statusDot = '';

      if (dateStr === todayStr) {
        if (record) {
          if (record.status === 'present') {
            style = 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60 font-semibold';
            statusDot = 'bg-emerald-500';
          } else {
            style = 'bg-amber-950/40 text-amber-400 border-amber-800/60 font-semibold animate-pulse';
            statusDot = 'bg-amber-500';
          }
        } else {
          style = 'bg-slate-900 border-blue-500 text-slate-100 font-bold';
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
        // Weekday in the past after employee joined, but no attendance log found -> Absent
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

  const changeMonth = (offset) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  // Format shift times helper
  const formatTime = (isoString) => {
    if (!isoString) return '---';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <CalendarIcon className="h-6 w-6 text-blue-500" />
          <span>My Attendance Log</span>
        </h1>
        <p className="text-sm text-slate-400">Track your check-in history, status, and log shifts daily.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Calendar Column */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          {/* Calendar Header */}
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

          {/* Calendar Grid */}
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

          {/* Calendar Legend */}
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
              <span>Rest/Unlogged</span>
            </div>
          </div>
        </div>

        {/* Check-In Controls & Logs Sidepanel */}
        <div className="space-y-6">
          {/* Action Trigger Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-md font-bold text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              <span>Shift Logger</span>
            </h3>
            
            <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-2 text-center">
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Today's Shift Status</p>
              <p className="text-lg font-bold text-white">
                {todayRecord ? (todayRecord.check_out ? 'Shift Logged' : 'Active Shift') : 'No shift logged'}
              </p>
              {todayRecord && (
                <div className="text-xs text-slate-400 space-y-1 pt-1 border-t border-slate-900">
                  <div className="flex justify-between px-2">
                    <span>In:</span>
                    <span className="font-mono">{formatTime(todayRecord.check_in)}</span>
                  </div>
                  <div className="flex justify-between px-2">
                    <span>Out:</span>
                    <span className="font-mono">{formatTime(todayRecord.check_out)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              {!todayRecord ? (
                <button
                  onClick={handleCheckIn}
                  disabled={actionLoading}
                  className="w-full flex justify-center items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-blue-500 transition cursor-pointer disabled:opacity-50"
                >
                  {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Clock In Now'}
                </button>
              ) : !todayRecord.check_out ? (
                <button
                  onClick={handleCheckOut}
                  disabled={actionLoading}
                  className="w-full flex justify-center items-center gap-2 rounded-xl bg-amber-600 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-amber-500 transition cursor-pointer disabled:opacity-50"
                >
                  {actionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Clock Out Now'}
                </button>
              ) : (
                <div className="w-full text-center py-3 rounded-xl border border-emerald-950 bg-emerald-950/20 text-emerald-400 font-semibold text-sm">
                  Shift Completed Successfully
                </div>
              )}
            </div>
          </div>

          {/* Logs List Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 max-h-[350px] overflow-y-auto">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Shift Logs History</h3>
            <div className="space-y-3">
              {[...attendance]
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 10)
                .map((log) => (
                  <div key={log.id} className="p-3 border border-slate-850 bg-slate-950/40 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <p className="font-semibold text-slate-200">{new Date(log.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                        In: {formatTime(log.check_in)} | Out: {formatTime(log.check_out)}
                      </p>
                    </div>
                    {log.status === 'present' ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    ) : log.status === 'incomplete' ? (
                      <AlertTriangle className="h-5 w-5 text-amber-500 animate-pulse" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                ))}
              {attendance.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-4">No attendance records logged.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeAttendance;
