import React, { useState, useEffect } from 'react';
import { 
  Search, 
  UserPlus, 
  Edit, 
  Trash2, 
  Loader2, 
  Upload, 
  X,
  Phone,
  Calendar,
  Briefcase
} from 'lucide-react';
import { 
  getAllUsers, 
  saveUserProfile, 
  deleteUserProfile, 
  uploadProfilePicture 
} from '../../config/dbService';
import { useToast } from '../../components/UI/Toast';

const EmployeeCRUD = () => {
  const { success, error: toastError } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');

  // Modal controls
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Form Fields State
  const [formData, setFormData] = useState({
    uid: '',
    name: '',
    email: '',
    role: 'employee',
    department: 'Engineering',
    designation: '',
    contact: '',
    joining_date: new Date().toISOString().split('T')[0],
    manager_id: ''
  });

  const [tempProfilePic, setTempProfilePic] = useState(null);
  const [tempFile, setTempFile] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const allUsers = await getAllUsers();
      setUsers(allUsers);
    } catch (error) {
      console.error(error);
      toastError('Failed to load employee list.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData({
      uid: '',
      name: '',
      email: '',
      role: 'employee',
      department: 'Engineering',
      designation: '',
      contact: '',
      joining_date: new Date().toISOString().split('T')[0],
      manager_id: ''
    });
    setTempProfilePic(null);
    setTempFile(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setFormData({
      uid: user.uid,
      name: user.name || '',
      email: user.email || '',
      role: user.role || 'employee',
      department: user.department || 'Engineering',
      designation: user.designation || '',
      contact: user.contact || '',
      joining_date: user.joining_date || new Date().toISOString().split('T')[0],
      manager_id: user.manager_id || ''
    });
    setTempProfilePic(user.profile_pic_url || null);
    setTempFile(null);
    setModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setTempFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setTempProfilePic(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (uid) => {
    if (!window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) return;
    try {
      await deleteUserProfile(uid);
      setUsers(prev => prev.filter(u => u.uid !== uid));
      success('User profile deleted.');
    } catch (error) {
      console.error(error);
      toastError('Failed to delete user.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.designation) {
      toastError('Please fill in name, email, and designation.');
      return;
    }

    setModalLoading(true);
    try {
      let uid = formData.uid || 'usr_' + Math.random().toString(36).substr(2, 9);
      let picUrl = tempProfilePic || '';

      if (tempFile) {
        picUrl = await uploadProfilePicture(uid, tempFile);
      }

      const userPayload = {
        uid,
        name: formData.name,
        email: formData.email,
        role: formData.role,
        department: formData.department,
        designation: formData.designation,
        contact: formData.contact,
        joining_date: formData.joining_date,
        manager_id: formData.role === 'employee' ? (formData.manager_id || null) : null,
        profile_pic_url: picUrl
      };

      await saveUserProfile(uid, userPayload);
      success(formData.uid ? 'Profile updated successfully!' : 'New user created successfully!');
      setModalOpen(false);
      fetchUsers(); // Refresh
    } catch (error) {
      console.error(error);
      toastError(error.message || 'Failed to save employee profile.');
    } finally {
      setModalLoading(false);
    }
  };

  // Filter lists
  const filteredUsers = users.filter((u) => {
    const matchesSearch = 
      u.name?.toLowerCase().includes(search.toLowerCase()) || 
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesDept = deptFilter === 'all' || u.department === deptFilter;
    return matchesSearch && matchesRole && matchesDept;
  });

  const managers = users.filter(u => u.role === 'manager');

  const roleBadgeColors = {
    admin: 'bg-red-950/40 text-red-400 border border-red-800/40',
    manager: 'bg-amber-950/40 text-amber-400 border border-amber-800/40',
    employee: 'bg-blue-950/40 text-blue-400 border border-blue-800/40'
  };

  return (
    <div className="space-y-6 font-sans text-slate-100">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-blue-500" />
            <span>Employee Directory</span>
          </h1>
          <p className="text-sm text-slate-400">Add, edit, manage, and delete profiles of system staff.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex justify-center items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-blue-500 transition cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add Employee</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center shadow-md">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-slate-500" />
          </div>
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 pl-9 pr-3 text-slate-200 placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
          />
        </div>

        {/* Filter Role */}
        <div className="w-full md:w-44 flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Role:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="employee">Employee</option>
          </select>
        </div>

        {/* Filter Department */}
        <div className="w-full md:w-48 flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Dept:</span>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
          >
            <option value="all">All Depts</option>
            <option value="Engineering">Engineering</option>
            <option value="Marketing">Marketing</option>
            <option value="Product">Product</option>
            <option value="HR">HR</option>
            <option value="Operations">Operations</option>
          </select>
        </div>
      </div>

      {/* Directory Table */}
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
                  <th className="px-6 py-4">Department & Role</th>
                  <th className="px-6 py-4">Contact & Date</th>
                  <th className="px-6 py-4">Assigned Manager</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {filteredUsers.map((user) => {
                  const manager = users.find(u => u.uid === user.manager_id);
                  return (
                    <tr key={user.uid} className="hover:bg-slate-850/20 transition">
                      {/* Name Card */}
                      <td className="px-6 py-4 flex items-center gap-3">
                        <img
                          src={user.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                          alt={user.name}
                          className="h-9 w-9 rounded-full object-cover border border-slate-700"
                        />
                        <div>
                          <p className="font-semibold text-white leading-tight">{user.name}</p>
                          <p className="text-[10px] text-slate-500">{user.email}</p>
                        </div>
                      </td>

                      {/* Dept & Designation */}
                      <td className="px-6 py-4 space-y-1">
                        <p className="text-xs text-slate-200">{user.designation || 'Staff'}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-400 font-semibold uppercase">{user.department}</span>
                          <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 mt-0.5 rounded ${roleBadgeColors[user.role]}`}>
                            {user.role}
                          </span>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="px-6 py-4 space-y-0.5 text-xs text-slate-400">
                        <p className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-slate-500" />
                          <span>{user.contact || 'No contact'}</span>
                        </p>
                        <p className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-slate-500" />
                          <span>Joined {user.joining_date}</span>
                        </p>
                      </td>

                      {/* Manager */}
                      <td className="px-6 py-4">
                        {user.role === 'employee' ? (
                          manager ? (
                            <div className="flex items-center gap-2">
                              <img
                                src={manager.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                                alt={manager.name}
                                className="h-5 w-5 rounded-full object-cover border border-slate-750"
                              />
                              <span className="text-xs font-medium text-slate-300">{manager.name}</span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-550">Unassigned</span>
                          )
                        ) : (
                          <span className="text-xs text-slate-600">N/A</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-3">
                          <button
                            onClick={() => handleOpenEdit(user)}
                            className="p-1.5 hover:bg-slate-800 hover:text-blue-400 rounded-lg text-slate-400 transition cursor-pointer"
                            title="Edit Profile"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(user.uid)}
                            className="p-1.5 hover:bg-slate-800 hover:text-red-400 rounded-lg text-slate-400 transition cursor-pointer"
                            title="Delete User"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-10 text-slate-500">
                      No matching employee records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
              <h2 className="text-md font-bold text-white uppercase tracking-wider">
                {editingUser ? `Edit Employee - ${editingUser.name}` : 'Add New Employee'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 max-h-[75vh]">
              {/* Photo Upload Area */}
              <div className="flex flex-col sm:flex-row items-center gap-4 pb-4 border-b border-slate-850">
                <div className="relative group">
                  <img
                    src={tempProfilePic || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                    alt="Upload pic"
                    className="h-20 w-20 rounded-full object-cover border border-slate-700 shadow-md group-hover:opacity-75 transition"
                  />
                  <label className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition duration-200 cursor-pointer">
                    <Upload className="h-5 w-5 text-white" />
                    <input type="file" onChange={handlePhotoChange} className="hidden" />
                  </label>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-200">Profile Picture</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Click image to upload file (PNG, JPG. Max 2MB).</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                    placeholder="Jane Doe"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                    placeholder="jane@company.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* System Role */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">System Role *</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                  >
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                {/* Department */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Department *</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Product">Product</option>
                    <option value="HR">HR</option>
                    <option value="Operations">Operations</option>
                  </select>
                </div>

                {/* Designation */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Designation *</label>
                  <input
                    type="text"
                    name="designation"
                    required
                    value={formData.designation}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                    placeholder="e.g. Senior QA Engineer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Contact */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Contact Phone</label>
                  <input
                    type="tel"
                    name="contact"
                    value={formData.contact}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>

                {/* Joining Date */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Joining Date</label>
                  <input
                    type="date"
                    name="joining_date"
                    value={formData.joining_date}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                  />
                </div>
              </div>

              {/* Dynamic Manager Selector (Only if Employee role is active) */}
              {formData.role === 'employee' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Assign Supervisor Manager</label>
                  <select
                    name="manager_id"
                    value={formData.manager_id}
                    onChange={handleInputChange}
                    className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2 px-3 text-slate-200 text-xs focus:outline-none focus:border-blue-500 transition"
                  >
                    <option value="">No Manager Assigned</option>
                    {managers.map((m) => (
                      <option key={m.uid} value={m.uid}>
                        {m.name} ({m.department})
                      </option>
                    ))}
                  </select>
                </div>
              )}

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
                  className="flex justify-center items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-lg hover:bg-blue-500 transition cursor-pointer disabled:opacity-50"
                >
                  {modalLoading && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>Save Profile</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeCRUD;
