import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, Award, Loader2, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getEmployeeReviews } from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const EmployeeReviews = () => {
  const { currentUser } = useAuth();
  const { error: toastError } = useToast();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReview, setSelectedReview] = useState(null);

  useEffect(() => {
    if (!currentUser) return;

    const fetchReviews = async () => {
      try {
        setLoading(true);
        const userReviews = await getEmployeeReviews(currentUser.uid);
        const sortedReviews = userReviews.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        setReviews(sortedReviews);
        if (sortedReviews.length > 0) {
          setSelectedReview(sortedReviews[sortedReviews.length - 1]);
        }
      } catch (error) {
        console.error(error);
        toastError('Failed to load performance reviews.');
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [currentUser]);

  // Render SVG Line Chart instead of Recharts
  const renderSVGLineChart = () => {
    if (reviews.length === 0) return null;
    
    const width = 500;
    const height = 150;
    const padding = 30;
    
    // Calculate coordinates
    const points = reviews.map((r, i) => {
      const x = padding + (i / Math.max(reviews.length - 1, 1)) * (width - padding * 2);
      // Rating scale: 1 is bottom (height - padding), 5 is top (padding)
      const y = height - padding - ((r.overall_rating - 1) / 4) * (height - padding * 2);
      return { x, y, rating: r.overall_rating, period: r.period };
    });
    
    const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
    
    // Area path under the line for fill
    const areaPoints = points.length > 0 
      ? `${points[0].x},${height - padding} ${polylinePoints} ${points[points.length - 1].x},${height - padding}`
      : '';

    return (
      <div className="relative w-full overflow-hidden pt-4">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2"/>
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0"/>
            </linearGradient>
          </defs>
          
          {/* Y Axis Grid Lines */}
          {[1, 2, 3, 4, 5].map((val) => {
            const y = height - padding - ((val - 1) / 4) * (height - padding * 2);
            return (
              <g key={val}>
                <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#1e293b" strokeDasharray="3 3" />
                <text x={padding - 10} y={y + 4} fill="#64748b" fontSize={9} textAnchor="end">{val}.0</text>
              </g>
            );
          })}
          
          {/* Gradient Area under line */}
          {areaPoints && <polygon points={areaPoints} fill="url(#chartGradient)" />}
          
          {/* Line */}
          <polyline
            fill="none"
            stroke="#3b82f6"
            strokeWidth="3"
            points={polylinePoints}
          />
          
          {/* Data Circles / Tooltips */}
          {points.map((p, i) => (
            <g key={i} className="group cursor-pointer">
              <circle
                cx={p.x}
                cy={p.y}
                r="4"
                fill="#020617"
                stroke="#3b82f6"
                strokeWidth="2.5"
              />
              <circle cx={p.x} cy={p.y} r="12" fill="transparent" />
              <title>{`${p.period}: ${p.rating.toFixed(1)} stars`}</title>
            </g>
          ))}
          
          {/* X Axis Labels */}
          {points.map((p, i) => (
            <text 
              key={i} 
              x={p.x} 
              y={height - 8} 
              fill="#64748b" 
              fontSize={9} 
              textAnchor="middle"
            >
              {p.period}
            </text>
          ))}
        </svg>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  // Average Score Calc
  const overallAvg = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.overall_rating, 0) / reviews.length).toFixed(1)
    : 'N/A';

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Award className="h-6 w-6 text-amber-500" />
          <span>My Performance Evaluations</span>
        </h1>
        <p className="text-sm text-slate-400">View performance score trends and detailed feedback from manager reviews.</p>
      </div>

      {reviews.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center shadow-lg">
          <p className="text-slate-500 text-sm">No performance evaluations have been logged for your profile yet.</p>
        </div>
      ) : (
        <>
          {/* Trend Chart Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-md font-bold text-white">Performance Score Trends</h3>
                <p className="text-xs text-slate-400">Chronological ratings mapping your career growth.</p>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-right">
                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Average Rating</span>
                <p className="text-lg font-extrabold text-amber-400">{overallAvg} <span className="text-xs text-slate-400">/ 5.0</span></p>
              </div>
            </div>

            {/* Custom SVG Line Chart */}
            {renderSVGLineChart()}
          </div>

          {/* Grid Split: History List vs Details Viewer */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Evaluations History List */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Evaluations History</h3>
              <div className="space-y-3">
                {[...reviews]
                  .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                  .map((rev) => (
                    <button
                      key={rev.id}
                      onClick={() => setSelectedReview(rev)}
                      className={`
                        w-full p-4 border rounded-xl flex justify-between items-center text-left transition cursor-pointer
                        ${selectedReview?.id === rev.id 
                          ? 'border-blue-500 bg-blue-950/20 text-blue-400' 
                          : 'border-slate-850 bg-slate-950/40 text-slate-300 hover:border-slate-800'
                        }
                      `}
                    >
                      <div className="space-y-1">
                        <p className="font-semibold text-slate-200">{rev.period}</p>
                        <p className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(rev.created_at).toLocaleDateString()}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-sm font-bold bg-slate-900/80 px-2.5 py-1 rounded-lg">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        <span>{rev.overall_rating.toFixed(1)}</span>
                      </div>
                    </button>
                  ))}
              </div>
            </div>

            {/* Selected Review Details Panel */}
            {selectedReview && (
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
                <div className="flex justify-between items-center border-b border-slate-850 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">Review Summary - {selectedReview.period}</h3>
                    <p className="text-xs text-slate-400">Logged rating break-down and feedback commentary.</p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-950 px-4 py-2 rounded-xl border border-slate-850">
                    <span className="text-[10px] text-slate-550 font-semibold uppercase tracking-wider mr-1">Overall</span>
                    <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                    <span className="text-base font-extrabold text-white">{selectedReview.overall_rating.toFixed(1)}</span>
                  </div>
                </div>

                {/* Stars Breakdown Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: 'Technical Skills', val: selectedReview.technical_skills },
                    { label: 'Communication', val: selectedReview.communication },
                    { label: 'Teamwork', val: selectedReview.teamwork },
                    { label: 'Problem Solving', val: selectedReview.problem_solving },
                    { label: 'Leadership', val: selectedReview.leadership }
                  ].map((skill, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-slate-950/40 border border-slate-850 rounded-xl">
                      <span className="text-xs font-medium text-slate-400">{skill.label}</span>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, idx) => (
                          <Star 
                            key={idx} 
                            className={`h-3.5 w-3.5 ${idx < Math.round(skill.val) ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} 
                          />
                        ))}
                        <span className="text-xs font-bold text-slate-200 ml-1">({skill.val})</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Manager Comments */}
                <div className="space-y-2 border-t border-slate-850 pt-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <MessageSquare className="h-4 w-4 text-blue-400" />
                    <span>Manager Comments</span>
                  </h4>
                  <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl text-sm italic text-slate-300 leading-relaxed">
                    "{selectedReview.comments}"
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default EmployeeReviews;
