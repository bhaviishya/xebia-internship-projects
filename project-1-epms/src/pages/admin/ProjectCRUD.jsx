import React, { useState, useEffect } from 'react';
import { 
  FolderKanban, 
  FolderPlus, 
  Edit, 
  Trash2, 
  Loader2, 
  X,
  Users,
  Calendar,
  AlertTriangle
} from 'lucide-react';
import { 
  getAllProjects, 
  getAllUsers, 
  saveProject, 
  deleteProject 
} from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const ProjectCRUD = () => {
  const { success, error: toastError } = useToast();

  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal Controls
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    desc: '',
    start_date: '',
    end_date: '',
    status: 'not_started',
    priority: 'medium',
    manager_id: '',
    members: [] // Array of employee UIDs
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [allProjects, allUsers] = await Promise.all([
        getAllProjects(),
        getAllUsers()
      ]);
      setProjects(allProjects);
      setUsers(allUsers);
    } catch (error) {
      console.error(error);
      toastError('Failed to load project board.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    const managers = users.filter(u => u.role === 'manager');
    setEditingProject(null);
    setFormData({
      id: '',
      name: '',
      desc: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days out
      status: 'not_started',
      priority: 'medium',
      manager_id: managers.length > 0 ? managers[0].uid : '',
      members: []
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (project) => {
    setEditingProject(project);
    setFormData({
      id: project.id,
      name: project.name || '',
      desc: project.desc || '',
      start_date: project.start_date || '',
      end_date: project.end_date || '',
      status: project.status || 'not_started',
      priority: project.priority || 'medium',
      manager_id: project.manager_id || '',
      members: project.members || []
    });
    setModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleMemberCheckbox = (uid) => {
    setFormData(prev => {
      const currentMembers = [...prev.members];
      if (currentMembers.includes(uid)) {
        return { ...prev, members: currentMembers.filter(id => id !== uid) };
      } else {
        return { ...prev, members: [...currentMembers, uid] };
      }
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project? This will remove all manager and member linkings.')) return;
    try {
      await deleteProject(id);
      setProjects(prev => prev.filter(p => p.id !== id));
      success('Project removed successfully.');
    } catch (error) {
      console.error(error);
      toastError('Failed to delete project.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.desc || !formData.manager_id) {
      toastError('Please fill in name, description, and assign a manager.');
      return;
    }

    setModalLoading(true);
    try {
      await saveProject(formData);
      success(formData.id ? 'Project updated successfully!' : 'New project created successfully!');
      setModalOpen(false);
      fetchData();
    } catch (error) {
      console.error(error);
      toastError('Failed to save project details.');
    } finally {
      setModalLoading(false);
    }
  };

  const managers = users.filter(u => u.role === 'manager');
  const employees = users.filter(u => u.role === 'employee');

  const statusColors = {
    'not_started': 'bg-slate-800 text-slate-400 border-slate-700',
    'in_progress': 'bg-blue-950/40 text-blue-400 border-blue-900/50',
    'completed': 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50',
    'on_hold': 'bg-amber-950/40 text-amber-400 border-amber-900/50'
  };

  const priorityColors = {
    'low': 'text-slate-400',
    'medium': 'text-blue-450 font-medium',
    'high': 'text-amber-450 font-medium',
    'critical': 'text-red-400 font-bold'
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <FolderKanban className="h-6 w-6 text-blue-500" />
            <span>Projects Board</span>
          </h1>
          <p className="text-sm text-slate-400">Initialize, assign managers, and allocate team members for company deliverables.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex justify-center items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-blue-500 transition cursor-pointer"
        >
          <FolderPlus className="h-4 w-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Projects Grid Board */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const manager = users.find(u => u.uid === project.manager_id);
            return (
              <div key={project.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-4 hover:border-slate-700/50 transition">
                {/* Name & Status */}
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="text-sm font-bold text-white leading-tight">{project.name}</h3>
                    <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded border flex-shrink-0 ${statusColors[project.status]}`}>
                      {project.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{project.desc}</p>
                </div>

                {/* Meta details */}
                <div className="space-y-2 text-xs pt-3 border-t border-slate-850">
                  {/* Supervisor */}
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Manager</span>
                    {manager ? (
                      <div className="flex items-center gap-1.5">
                        <img
                          src={manager.profile_pic_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'}
                          alt={manager.name}
                          className="h-4 w-4 rounded-full object-cover border border-slate-800"
                        />
                        <span className="text-slate-350 text-[11px] font-medium">{manager.name}</span>
                      </div>
                    ) : (
                      <span className="text-slate-500 italic">None assigned</span>
                    )}
                  </div>

                  {/* Priority & Date */}
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Priority</span>
                    <span className={`text-[10px] uppercase font-bold ${priorityColors[project.priority]}`}>{project.priority}</span>
                  </div>

                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-0.5">
                      <Calendar className="h-3 w-3" />
                      <span>Timeline</span>
                    </span>
                    <span className="text-slate-300 font-medium">{project.start_date} to {project.end_date}</span>
                  </div>
                </div>

                {/* Team Allocations */}
                <div className="space-y-2 pt-2 border-t border-slate-850">
                  <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    <span>Allocated Staff ({project.members?.length || 0})</span>
                  </span>
                  
                  <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto">
                    {project.members && project.members.map((memberUid) => {
                      const member = users.find(u => u.uid === memberUid);
                      if (!member) return null;
                      return (
                        <div 
                          key={memberUid}
                          className="flex items-center gap-1 bg-slate-950/60 border border-slate-850 px-1.5 py-0.5 rounded text-[10px] text-slate-300 font-medium"
                          title={member.name}
                        >
                          <img
                            src={member.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                            alt={member.name}
                            className="h-3 w-3 rounded-full object-cover border border-slate-800"
                          />
                          <span>{member.name.split(' ')[0]}</span>
                        </div>
                      );
                    })}
                    {(!project.members || project.members.length === 0) && (
                      <p className="text-[10px] text-slate-550 italic">None assigned</p>
                    )}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="flex justify-end gap-2 pt-3 border-t border-slate-850 text-right">
                  <button
                    onClick={() => handleOpenEdit(project)}
                    className="p-1.5 hover:bg-slate-850 hover:text-blue-400 rounded-lg text-slate-400 transition cursor-pointer"
                    title="Edit Project"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="p-1.5 hover:bg-slate-850 hover:text-red-400 rounded-lg text-slate-400 transition cursor-pointer"
                    title="Delete Project"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

              </div>
            );
          })}
          {projects.length === 0 && (
            <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center shadow-lg">
              <p className="text-slate-500 text-sm">No active initiatives found. Click 'New Project' to create one.</p>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Project Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
              <h2 className="text-md font-bold text-white uppercase tracking-wider">
                {editingProject ? `Edit Project - ${editingProject.name}` : 'Create New Project'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 max-h-[75vh]">
              {/* Project Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Project Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                  placeholder="e.g. Synergy Cloud Migration"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Description *</label>
                <textarea
                  name="desc"
                  required
                  rows={3}
                  value={formData.desc}
                  onChange={handleInputChange}
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition leading-relaxed"
                  placeholder="Provide objective specifications, features scope, deliverables..."
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Start Date */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Start Date *</label>
                  <input
                    type="date"
                    name="start_date"
                    required
                    value={formData.start_date}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                  />
                </div>

                {/* End Date */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">End Date *</label>
                  <input
                    type="date"
                    name="end_date"
                    required
                    value={formData.end_date}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Status */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Status *</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                  >
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="on_hold">On Hold</option>
                  </select>
                </div>

                {/* Priority */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Priority *</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>

                {/* Assign Supervisor */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Project Manager *</label>
                  <select
                    name="manager_id"
                    value={formData.manager_id}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                  >
                    <option value="">Choose Manager</option>
                    {managers.map((m) => (
                      <option key={m.uid} value={m.uid}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Assign Members Checkboxes */}
              <div className="space-y-2 border-t border-slate-850 pt-4">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-blue-400" />
                  <span>Allocate Project Staff</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-slate-950/40 border border-slate-850 rounded-xl max-h-40 overflow-y-auto">
                  {employees.map((emp) => (
                    <label 
                      key={emp.uid}
                      className="flex items-center gap-2 text-xs text-slate-300 select-none cursor-pointer hover:text-white"
                    >
                      <input
                        type="checkbox"
                        checked={formData.members.includes(emp.uid)}
                        onChange={() => handleMemberCheckbox(emp.uid)}
                        className="rounded border-slate-800 bg-slate-950 text-blue-600 focus:ring-blue-500"
                      />
                      <span>{emp.name}</span>
                    </label>
                  ))}
                  {employees.length === 0 && (
                    <p className="col-span-full text-[10px] text-slate-550 text-center py-4">No employees registered to allocate.</p>
                  )}
                </div>
              </div>

              {/* Form Action Footer */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-850">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-800 bg-slate-950/20 hover:bg-slate-955 rounded-xl text-xs font-semibold text-slate-300 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="flex justify-center items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-lg hover:bg-blue-500 transition cursor-pointer"
                >
                  {modalLoading && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>Save Project</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectCRUD;
