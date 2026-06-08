import React, { useState } from 'react';
import { User, Phone, Lock, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { uploadProfilePicture } from '../config/dbService';
import { useToast } from '../components/UI/Toast';

const Settings = () => {
  const { currentUser, updateProfile, changePassword } = useAuth();
  const { success, error: toastError } = useToast();

  // Profile Edit State
  const [name, setName] = useState(currentUser?.name || '');
  const [contact, setContact] = useState(currentUser?.contact || '');
  const [profileLoading, setProfileLoading] = useState(false);

  // Profile Pic Upload State
  const [uploadingPic, setUploadingPic] = useState(false);

  // Password Edit State
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  if (!currentUser) return null;

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      await updateProfile({ name, contact });
      success('Profile updated successfully.');
    } catch (error) {
      console.error(error);
      toastError('Failed to update profile details.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate type and size
    if (!file.type.startsWith('image/')) {
      toastError('Please upload an image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toastError('File size must be under 2MB.');
      return;
    }

    setUploadingPic(true);
    try {
      const url = await uploadProfilePicture(currentUser.uid, file);
      // Auth context updates profile_pic_url inside users
      await updateProfile({ profile_pic_url: url });
      success('Profile picture updated successfully.');
    } catch (error) {
      console.error(error);
      toastError('Failed to upload profile picture.');
    } finally {
      setUploadingPic(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    setPasswordLoading(true);
    try {
      await changePassword(newPassword);
      success('Password changed successfully.');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error(error);
      setPasswordError(error.message || 'Failed to change password.');
      toastError('Password update failed.');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto font-sans text-slate-100">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Account Settings</h1>
        <p className="text-sm text-slate-400">Manage your profile details, avatar, and system security.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Profile Card & Avatar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col items-center text-center space-y-4 shadow-xl">
          <div className="relative group">
            <img
              src={currentUser.profile_pic_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
              alt={currentUser.name}
              className="h-28 w-28 rounded-full border-2 border-slate-700 object-cover shadow-md group-hover:opacity-75 transition"
            />
            <label className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition duration-200 cursor-pointer">
              {uploadingPic ? (
                <Loader2 className="h-6 w-6 text-white animate-spin" />
              ) : (
                <Upload className="h-6 w-6 text-white" />
              )}
              <input type="file" onChange={handleFileChange} disabled={uploadingPic} className="hidden" />
            </label>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white leading-snug">{currentUser.name}</h2>
            <p className="text-xs text-slate-400 font-medium">{currentUser.designation}</p>
            <p className="text-xs text-blue-500 font-semibold uppercase tracking-wider mt-1">{currentUser.department}</p>
          </div>

          <div className="w-full pt-4 border-t border-slate-850 text-left space-y-2 text-xs text-slate-400">
            <div className="flex justify-between">
              <span className="font-semibold text-slate-500">Email:</span>
              <span>{currentUser.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-slate-500">Joining Date:</span>
              <span>{currentUser.joining_date}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-slate-500">System ID:</span>
              <span className="font-mono text-[10px]">{currentUser.uid}</span>
            </div>
          </div>
        </div>

        {/* Form Fields & Password Update */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Details Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
              <User className="h-5 w-5 text-blue-500" />
              <h3 className="text-lg font-bold text-white">Profile Details</h3>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Full Name</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <User className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-3 text-slate-200 placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
                    />
                  </div>
                </div>

                {/* Contact Phone */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Contact Number</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Phone className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="tel"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-3 text-slate-200 placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-blue-500 transition cursor-pointer"
                >
                  {profileLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span>Save Changes</span>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Password Security Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-850 pb-3">
              <Lock className="h-5 w-5 text-blue-500" />
              <h3 className="text-lg font-bold text-white">Security & Password</h3>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              {passwordError && (
                <div className="p-3 bg-red-950/40 border border-red-800/40 rounded-xl text-sm text-red-400 font-medium">
                  {passwordError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* New Password */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">New Password</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Lock className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-3 text-slate-200 placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
                      placeholder="Min 6 characters"
                    />
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Confirm Password</label>
                  <div className="relative rounded-xl shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Lock className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="block w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 pl-10 pr-3 text-slate-200 placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm transition"
                      placeholder="Re-enter password"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-blue-500 transition cursor-pointer"
                >
                  {passwordLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span>Update Password</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
