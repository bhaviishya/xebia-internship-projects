import React, { useState, useEffect } from 'react';
import { Star, Search, Calendar, MessageSquare, Award, Loader2, ArrowRight } from 'lucide-react';
import { getAllReviews, getAllUsers } from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const AdminReviews = () => {
  const { error: toastError } = useToast();

  const [reviews, setReviews] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter
  const [search, setSearch] = useState('');
  const [periodFilter, setPeriodFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [allReviews, allUsers] = await Promise.all([
          getAllReviews(),
          getAllUsers()
        ]);
        setReviews(allReviews);
        setUsers(allUsers);
      } catch (error) {
        console.error(error);
        toastError('Failed to load employee evaluations.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredReviews = reviews.filter(rev => {
    const employee = users.find(u => u.uid === rev.employee_id);
    const matchesSearch = employee ? employee.name.toLowerCase().includes(search.toLowerCase()) : false;
    const matchesPeriod = periodFilter === 'all' || rev.period === periodFilter;
    return matchesSearch && matchesPeriod;
  });

  // Extract unique periods for filter dropdown
  const uniquePeriods = Array.from(new Set(reviews.map(r => r.period)));

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Award className="h-6 w-6 text-blue-500" />
          <span>Performance Evaluations Directory</span>
        </h1>
        <p className="text-sm text-slate-400">View and audit all performance evaluations logged within the company.</p>
      </div>

      {/* Filter panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center shadow-md">
        {/* Search */}
        <div className="relative w-full sm:flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-slate-500" />
          </div>
          <input
            type="text"
            placeholder="Search by employee name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-slate-200 placeholder-slate-650 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
          />
        </div>

        {/* Period Filter */}
        <div className="w-full sm:w-56 flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Period:</span>
          <select
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
          >
            <option value="all">All Periods</option>
            {uniquePeriods.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Evaluations Listing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredReviews.map((rev) => {
          const employee = users.find(u => u.uid === rev.employee_id);
          const manager = users.find(u => u.uid === rev.manager_id);

          return (
            <div key={rev.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4 hover:border-slate-750 transition flex flex-col justify-between">
              
              {/* Join header cards */}
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-4">
                  {/* Employee Info */}
                  {employee ? (
                    <div className="flex items-center gap-2.5">
                      <img
                        src={employee.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                        alt={employee.name}
                        className="h-9 w-9 rounded-full object-cover border border-slate-700"
                      />
                      <div>
                        <p className="text-sm font-bold text-white leading-tight">{employee.name}</p>
                        <p className="text-[10px] text-slate-400 font-semibold uppercase">{employee.department} | {employee.designation}</p>
                      </div>
                    </div>
                  ) : (
                    <span className="text-slate-500 text-xs font-mono">ID: {rev.employee_id}</span>
                  )}

                  {/* Rating Score */}
                  <div className="flex items-center gap-1 bg-slate-950 border border-slate-850 px-2 py-1 rounded-lg text-xs font-bold text-amber-400">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span>{rev.overall_rating.toFixed(1)}</span>
                  </div>
                </div>

                {/* Star breakdowns display */}
                <div className="grid grid-cols-5 text-center gap-1 text-[9px] bg-slate-950/40 p-2 rounded-xl border border-slate-850">
                  <div>
                    <span className="text-slate-500 block font-semibold">TECH</span>
                    <span className="text-slate-200 font-bold font-mono">{rev.technical_skills}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-semibold">COMM</span>
                    <span className="text-slate-200 font-bold font-mono">{rev.communication}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-semibold">TEAM</span>
                    <span className="text-slate-200 font-bold font-mono">{rev.teamwork}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-semibold">SOLV</span>
                    <span className="text-slate-200 font-bold font-mono">{rev.problem_solving}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block font-semibold">LEAD</span>
                    <span className="text-slate-200 font-bold font-mono">{rev.leadership}</span>
                  </div>
                </div>

                {/* Feedback Comments */}
                <blockquote className="border-l-2 border-blue-500 pl-3 py-1 text-xs text-slate-300 italic line-clamp-3">
                  "{rev.comments}"
                </blockquote>
              </div>

              {/* Evaluator Footer */}
              <div className="flex justify-between items-center text-[10px] text-slate-550 pt-3 border-t border-slate-850">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-650" />
                  <span>Period: <strong className="text-slate-400">{rev.period}</strong></span>
                </div>
                {manager && (
                  <span>Evaluator: <strong className="text-slate-400">{manager.name}</strong></span>
                )}
              </div>

            </div>
          );
        })}
        {filteredReviews.length === 0 && (
          <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center shadow-lg">
            <p className="text-slate-550 text-sm">No employee evaluations match query filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReviews;
