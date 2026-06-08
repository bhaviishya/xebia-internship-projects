import React, { useState, useEffect } from 'react';
import { FolderKanban, Users, Calendar, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAllProjects, getAllUsers } from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const ManagerProjects = () => {
  const { currentUser } = useAuth();
  const { error: toastError } = useToast();

  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const [allProjects, allUsers] = await Promise.all([
          getAllProjects(),
          getAllUsers()
        ]);

        setUsers(allUsers);
        
        // Filter projects assigned to this manager
        const managed = allProjects.filter(p => p.manager_id === currentUser.uid);
        setProjects(managed);
      } catch (error) {
        console.error(error);
        toastError('Failed to load projects.');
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

  const statusColors = {
    'not_started': 'bg-slate-800 text-slate-400 border-slate-700',
    'in_progress': 'bg-blue-950/40 text-blue-400 border-blue-900/50',
    'completed': 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50',
    'on_hold': 'bg-amber-950/40 text-amber-400 border-amber-900/50'
  };

  const priorityColors = {
    'low': 'bg-slate-950 text-slate-400 border border-slate-800',
    'medium': 'bg-blue-950/20 text-blue-400 border border-blue-900/40',
    'high': 'bg-amber-950/20 text-amber-400 border border-amber-900/40',
    'critical': 'bg-red-950/20 text-red-400 border border-red-900/40 font-bold'
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <FolderKanban className="h-6 w-6 text-blue-500" />
          <span>Managed Projects</span>
        </h1>
        <p className="text-sm text-slate-400">View and track projects assigned under your supervision and their project team. </p>
      </div>

      {projects.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center shadow-lg">
          <p className="text-slate-500 text-sm">You are not currently supervising any active projects.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => (
            <div key={project.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-4">
              {/* Header Info */}
              <div className="space-y-2">
                <div className="flex justify-between items-start gap-4">
                  <h3 className="text-base font-bold text-white leading-tight">{project.name}</h3>
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border flex-shrink-0 ${statusColors[project.status]}`}>
                    {project.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{project.desc}</p>
              </div>

              {/* Specs & Dates */}
              <div className="grid grid-cols-2 gap-4 py-3 border-t border-b border-slate-850 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Priority</span>
                  <div>
                    <span className={`px-2 py-0.5 text-[10px] rounded font-medium ${priorityColors[project.priority]}`}>
                      {project.priority}
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>Timeline</span>
                  </span>
                  <p className="text-slate-300 font-medium">{project.start_date} to {project.end_date}</p>
                </div>
              </div>

              {/* Members Avatar List */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  <span>Team Members ({project.members?.length || 0})</span>
                </h4>
                
                <div className="flex flex-wrap gap-2">
                  {project.members && project.members.map((memberUid) => {
                    const member = users.find(u => u.uid === memberUid);
                    if (!member) return null;
                    return (
                      <div 
                        key={memberUid}
                        className="flex items-center gap-1.5 bg-slate-950/40 border border-slate-850 px-2 py-1 rounded-xl text-xs hover:border-slate-800 transition"
                        title={`${member.name} (${member.designation})`}
                      >
                        <img
                          src={member.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                          alt={member.name}
                          className="h-4 w-4 rounded-full object-cover border border-slate-700"
                        />
                        <span className="text-slate-300 font-medium">{member.name.split(' ')[0]}</span>
                      </div>
                    );
                  })}
                  {(!project.members || project.members.length === 0) && (
                    <p className="text-xs text-slate-500">No team members assigned.</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManagerProjects;
