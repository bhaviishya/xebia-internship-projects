import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  Search, 
  Download, 
  CheckCircle2, 
  AlertTriangle,
  XCircle, 
  Loader2 
} from 'lucide-react';
import { getAllAttendance, getAllUsers } from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const AdminAttendance = () => {
  const { success, error: toastError } = useToast();

  const [attendance, setAttendance] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState(''); // Empty means all dates

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [allAttendance, allUsers] = await Promise.all([
          getAllAttendance(),
          getAllUsers()
        ]);
        setAttendance(allAttendance);
        setUsers(allUsers);
      } catch (error) {
        console.error(error);
        toastError('Failed to load organizational attendance.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter list
  const filteredLogs = attendance.filter(log => {
    const user = users.find(u => u.uid === log.employee_id);
    const matchesSearch = user ? user.name.toLowerCase().includes(search.toLowerCase()) : false;
    const matchesDate = !dateFilter || log.date === dateFilter;
    return matchesSearch && matchesDate;
  });

  // Export to CSV Function
  const handleExportCSV = () => {
    if (filteredLogs.length === 0) {
      toastError('No logs available to export.');
      return;
    }

    const headers = ['Employee ID', 'Employee Name', 'Date', 'Check In', 'Check Out', 'Status'];
    const rows = filteredLogs.map(log => {
      const user = users.find(u => u.uid === log.employee_id);
      return [
        log.employee_id,
        user ? user.name : 'Unknown User',
        log.date,
        log.check_in ? new Date(log.check_in).toISOString() : '---',
        log.check_out ? new Date(log.check_out).toISOString() : '---',
        log.status
      ];
    });

    const csvContent = 
      'data:text/csv;charset=utf-8,' + 
      [headers.join(','), ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `EPMS_Attendance_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    success('CSV file downloaded successfully.');
  };

  // Compile trend chart data (count checked-ins per date)
  const getChartData = () => {
    const dates = {};
    const sorted = [...attendance].sort((a, b) => new Date(a.date) - new Date(b.date));
    sorted.forEach(log => {
      const key = log.date;
      if (!dates[key]) {
        dates[key] = { date: key, present: 0, incomplete: 0 };
      }
      if (log.status === 'present') dates[key].present++;
      else if (log.status === 'incomplete') dates[key].incomplete++;
    });
    return Object.values(dates).slice(-10);
  };

  const chartData = getChartData();

  const formatTime = (isoString) => {
    if (!isoString) return '---';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <CalendarIcon className="h-6 w-6 text-blue-500" />
            <span>Attendance Log Sheet</span>
          </h1>
          <p className="text-sm text-slate-400">Track check-in metrics and export attendance records.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="flex justify-center items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-slate-850 hover:text-blue-400 transition cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Stacked Bar Chart of Daily Active Counts */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">Attendance Volume Trend (Last 10 Log Days)</h3>
        <div className="h-48 w-full pt-2 flex flex-col justify-end">
          {chartData.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-16">No log volume data logged.</p>
          ) : (
            <div className="flex items-end justify-between h-36 px-2">
              {chartData.map((data, index) => {
                const total = data.present + data.incomplete;
                const maxTotal = Math.max(...chartData.map(d => d.present + d.incomplete), 1);
                const heightPercent = `${(total / maxTotal) * 100}%`;
                const presentPercent = total > 0 ? (data.present / total) * 100 : 0;
                const incompletePercent = total > 0 ? (data.incomplete / total) * 100 : 0;
                
                return (
                  <div key={index} className="flex flex-col items-center flex-1 group relative mx-1">
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 border border-slate-800 text-white text-[10px] rounded p-2 pointer-events-none z-10 space-y-1 font-sans">
                      <p className="font-bold border-b border-slate-800 pb-1">{data.date}</p>
                      <p className="text-emerald-400">Completed: {data.present}</p>
                      <p className="text-amber-450">Active: {data.incomplete}</p>
                    </div>
                    {/* Stacked Bar */}
                    <div 
                      style={{ height: heightPercent }}
                      className="w-8 flex flex-col justify-end rounded-t overflow-hidden min-h-[4px]"
                    >
                      {data.incomplete > 0 && (
                        <div 
                          style={{ height: `${incompletePercent}%` }} 
                          className="w-full bg-amber-500" 
                        />
                      )}
                      {data.present > 0 && (
                        <div 
                          style={{ height: `${presentPercent}%` }} 
                          className="w-full bg-emerald-500" 
                        />
                      )}
                    </div>
                    {/* Date Label */}
                    <span className="text-[9px] text-slate-400 mt-2 truncate w-full text-center font-mono">
                      {data.date.substring(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
        {/* Legend */}
        {chartData.length > 0 && (
          <div className="flex gap-4 text-xs text-slate-400 pt-2 border-t border-slate-850">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-emerald-500" />
              <span>Completed Shift</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-amber-500" />
              <span>Active Shift</span>
            </div>
          </div>
        )}
      </div>

      {/* Filter panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center shadow-md">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-slate-500" />
          </div>
          <input
            type="text"
            placeholder="Search employee by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-slate-200 placeholder-slate-650 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
          />
        </div>

        {/* Date Filter */}
        <div className="w-full md:w-56 flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Date:</span>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-250 text-xs focus:outline-none focus:border-blue-500 transition"
          />
        </div>
      </div>

      {/* Table grid */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-350">
              <thead className="text-xs uppercase tracking-wider text-slate-500 bg-slate-950/40">
                <tr>
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Check-In</th>
                  <th className="px-6 py-4">Check-Out</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {filteredLogs.map((log) => {
                  const user = users.find(u => u.uid === log.employee_id);
                  return (
                    <tr key={log.id} className="hover:bg-slate-850/20 transition">
                      {/* Name Card */}
                      <td className="px-6 py-4 flex items-center gap-3">
                        {user ? (
                          <>
                            <img
                              src={user.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                              alt={user.name}
                              className="h-8 w-8 rounded-full object-cover border border-slate-700"
                            />
                            <div>
                              <p className="font-semibold text-white leading-tight">{user.name}</p>
                              <p className="text-[10px] text-slate-500">{user.designation}</p>
                            </div>
                          </>
                        ) : (
                          <span className="text-slate-500 font-mono text-xs">{log.employee_id}</span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-xs font-medium text-slate-300">{log.date}</td>

                      {/* Clock In */}
                      <td className="px-6 py-4 font-mono text-xs">{formatTime(log.check_in)}</td>

                      {/* Clock Out */}
                      <td className="px-6 py-4 font-mono text-xs">{formatTime(log.check_out)}</td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        {log.status === 'present' ? (
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-400 bg-emerald-950/20 border border-emerald-900/50 px-2.5 py-0.5 rounded-full font-medium">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Present</span>
                          </span>
                        ) : log.status === 'incomplete' ? (
                          <span className="inline-flex items-center gap-1 text-xs text-amber-400 bg-amber-950/20 border border-amber-900/50 px-2.5 py-0.5 rounded-full font-medium">
                            <AlertTriangle className="h-3 w-3 animate-pulse" />
                            <span>Incomplete</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-red-400 bg-red-950/20 border border-red-900/50 px-2.5 py-0.5 rounded-full font-medium">
                            <XCircle className="h-3 w-3" />
                            <span>Absent</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredLogs.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-10 text-slate-500">
                      No shift records matching query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAttendance;
