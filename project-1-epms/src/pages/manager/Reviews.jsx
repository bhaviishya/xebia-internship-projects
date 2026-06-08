import React, { useState, useEffect } from 'react';
import { Users, Star, Loader2, MessageSquare, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAllUsers, createReview } from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const ManagerReviews = () => {
  const { currentUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [teamMembers, setTeamMembers] = useState([]);
  const [selectedUid, setSelectedUid] = useState('');
  const [period, setPeriod] = useState('Q2 2026');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Skill Ratings (1-5)
  const [ratings, setRatings] = useState({
    technical_skills: 5,
    communication: 5,
    teamwork: 5,
    problem_solving: 5,
    leadership: 5
  });

  const [comments, setComments] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    const fetchTeam = async () => {
      try {
        setLoading(true);
        const allUsers = await getAllUsers();
        const team = allUsers.filter(u => u.manager_id === currentUser.uid);
        setTeamMembers(team);
        if (team.length > 0) {
          setSelectedUid(team[0].uid);
        }
      } catch (error) {
        console.error(error);
        toastError('Failed to fetch team reports.');
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, [currentUser]);

  const handleRatingChange = (category, value) => {
    setRatings(prev => ({
      ...prev,
      [category]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUid || !comments.trim()) {
      toastError('Please select a team member and write review feedback.');
      return;
    }

    setSubmitting(true);
    try {
      const overallRating = (
        (ratings.technical_skills +
          ratings.communication +
          ratings.teamwork +
          ratings.problem_solving +
          ratings.leadership) / 5
      );

      const reviewPayload = {
        employee_id: selectedUid,
        manager_id: currentUser.uid,
        period,
        ...ratings,
        overall_rating: overallRating,
        comments
      };

      await createReview(reviewPayload);
      success('Performance review submitted successfully!');
      
      // Reset form comments and ratings
      setComments('');
      setRatings({
        technical_skills: 5,
        communication: 5,
        teamwork: 5,
        problem_solving: 5,
        leadership: 5
      });
    } catch (error) {
      console.error(error);
      toastError('Failed to log performance evaluation.');
    } finally {
      setSubmitting(false);
    }
  };

  // Star Input Component
  const StarInput = ({ label, category }) => {
    const activeVal = ratings[category];
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-950/40 border border-slate-850 rounded-xl gap-2 hover:border-slate-800 transition">
        <span className="text-xs font-semibold text-slate-350">{label}</span>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => handleRatingChange(category, star)}
              className="text-slate-600 hover:text-amber-400 focus:outline-none cursor-pointer transition transform active:scale-125 duration-100"
            >
              <Star 
                className={`h-6 w-6 ${star <= activeVal ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} 
              />
            </button>
          ))}
          <span className="text-sm font-bold text-slate-200 ml-2 font-mono">{activeVal}.0</span>
        </div>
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

  const selectedMember = teamMembers.find(t => t.uid === selectedUid);

  return (
    <div className="space-y-6 font-sans text-slate-100 max-w-4xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <Star className="h-6 w-6 text-amber-500 fill-amber-500" />
          <span>Write Performance Review</span>
        </h1>
        <p className="text-sm text-slate-400">Evaluate a team member's performance across key competencies.</p>
      </div>

      {teamMembers.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center shadow-lg">
          <p className="text-slate-500 text-sm">You do not have any registered team reports assigned.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          
          {/* Target & Period Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Employee Selector */}
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Users className="h-4 w-4 text-blue-400" />
                <span>Select Team Member</span>
              </label>
              <select
                value={selectedUid}
                onChange={(e) => setSelectedUid(e.target.value)}
                className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-slate-200 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
              >
                {teamMembers.map((member) => (
                  <option key={member.uid} value={member.uid}>
                    {member.name} ({member.designation})
                  </option>
                ))}
              </select>
            </div>

            {/* Period Input */}
            <div className="space-y-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Evaluation Period
              </label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-slate-200 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
              >
                <option value="Q1 2026">Q1 2026</option>
                <option value="Q2 2026">Q2 2026</option>
                <option value="Q3 2026">Q3 2026</option>
                <option value="Q4 2026">Q4 2026</option>
                <option value="Annual 2026">Annual 2026</option>
              </select>
            </div>
          </div>

          {/* Member mini card summary */}
          {selectedMember && (
            <div className="p-3 bg-slate-950/30 border border-slate-850 rounded-xl flex items-center gap-3 text-xs">
              <img
                src={selectedMember.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                alt={selectedMember.name}
                className="h-9 w-9 rounded-full object-cover border border-slate-700"
              />
              <div>
                <p className="font-semibold text-slate-200">{selectedMember.name}</p>
                <p className="text-[10px] text-slate-500">{selectedMember.designation} | {selectedMember.department}</p>
              </div>
            </div>
          )}

          {/* Stars Competencies Inputs */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Core Competency Star Ratings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <StarInput label="Technical Skills & Competency" category="technical_skills" />
              <StarInput label="Communication & Articulation" category="communication" />
              <StarInput label="Teamwork & Collaboration" category="teamwork" />
              <StarInput label="Problem Solving & Analytics" category="problem_solving" />
              <div className="md:col-span-2">
                <StarInput label="Leadership & Ownership" category="leadership" />
              </div>
            </div>
          </div>

          {/* Feedback Comments Textarea */}
          <div className="space-y-2 border-t border-slate-850 pt-4">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <MessageSquare className="h-4 w-4 text-blue-400" />
              <span>Written Assessment & Feedback Comments</span>
            </label>
            <textarea
              required
              rows={4}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="block w-full rounded-xl border border-slate-800 bg-slate-950 p-4 text-slate-200 placeholder-slate-650 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition leading-relaxed"
              placeholder="Provide constructive feedback, achievements, strengths, and areas of improvement..."
            />
          </div>

          {/* Form Submit Footer */}
          <div className="flex justify-end pt-2 border-t border-slate-850">
            <button
              type="submit"
              disabled={submitting}
              className="flex justify-center items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-blue-500 transition cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  <span>Submit Evaluation</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ManagerReviews;
