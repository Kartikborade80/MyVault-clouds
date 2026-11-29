import React, { useState, useRef } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Globe,
  Camera,
  Lock,
  Shield,
  CheckCircle2,
  AlertCircle,
  HardDrive
} from 'lucide-react';
import { updateProfile, uploadAvatar, updatePassword } from '../supabaseClient';

export default function ProfileModal({
  isOpen,
  onClose,
  user,
  profile,
  onProfileUpdated
}) {
  const [tab, setTab] = useState('profile'); // 'profile' | 'password' | 'security'
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [mobile, setMobile] = useState(profile?.mobile || '');
  const [dob, setDob] = useState(profile?.dob || '');
  const [address, setAddress] = useState(profile?.address || '');
  const [country, setCountry] = useState(profile?.country || '');
  const [avatarUploading, setAvatarUploading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const avatarInputRef = useRef(null);

  if (!isOpen) return null;

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setAvatarUploading(true);
    setError(null);
    try {
      const publicUrl = await uploadAvatar(user.id, file);
      onProfileUpdated && onProfileUpdated();
      setMessage('Profile avatar updated successfully!');
    } catch (err) {
      console.error('Avatar upload failed:', err);
      setError('Failed to upload avatar image.');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      await updateProfile(user.id, {
        full_name: fullName,
        mobile,
        dob: dob || null,
        address,
        country
      });
      setMessage('Profile updated successfully!');
      onProfileUpdated && onProfileUpdated();
    } catch (err) {
      console.error('Profile update failed:', err);
      setError(err.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      await updatePassword(newPassword);
      setMessage('Your password was changed successfully!');
      setNewPassword('');
      setConfirmPassword('');
      setCurrentPassword('');
    } catch (err) {
      console.error('Password change failed:', err);
      setError(err.message || 'Failed to change password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#2E7D32] flex items-center justify-center border border-[#C8E6C9]">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#263238]">Account & Profile</h3>
              <p className="text-xs text-[#717171] font-medium">Manage personal details and locker security</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-slate-100 px-7 gap-6 text-sm font-bold">
          <button
            type="button"
            onClick={() => {
              setTab('profile');
              setError(null);
              setMessage(null);
            }}
            className={`py-3.5 border-b-2 transition-colors ${
              tab === 'profile'
                ? 'border-[#4CAF4F] text-[#4CAF4F]'
                : 'border-transparent text-[#717171] hover:text-[#263238]'
            }`}
          >
            Personal Information
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('password');
              setError(null);
              setMessage(null);
            }}
            className={`py-3.5 border-b-2 transition-colors ${
              tab === 'password'
                ? 'border-[#4CAF4F] text-[#4CAF4F]'
                : 'border-transparent text-[#717171] hover:text-[#263238]'
            }`}
          >
            Change Password
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('security');
              setError(null);
              setMessage(null);
            }}
            className={`py-3.5 border-b-2 transition-colors ${
              tab === 'security'
                ? 'border-[#4CAF4F] text-[#4CAF4F]'
                : 'border-transparent text-[#717171] hover:text-[#263238]'
            }`}
          >
            Security & Storage
          </button>
        </div>

        {/* Messages */}
        <div className="p-7 pb-0">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {message && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              <span>{message}</span>
            </div>
          )}
        </div>

        {/* Tab 1: Profile */}
        {tab === 'profile' && (
          <form onSubmit={handleUpdateProfile} className="p-7 space-y-4">
            {/* Avatar upload */}
            <div className="flex items-center gap-4 pb-2">
              <div className="relative group cursor-pointer" onClick={() => avatarInputRef.current?.click()}>
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#4CAF4F] to-[#2E7D32] text-white flex items-center justify-center font-bold text-xl overflow-hidden shadow-sm">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span>{(profile?.full_name || user?.email || 'U').charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <div className="absolute inset-0 bg-slate-900/40 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-5 h-5" />
                </div>
                <input
                  type="file"
                  ref={avatarInputRef}
                  onChange={handleAvatarChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={avatarUploading}
                  className="px-4 py-1.5 bg-[#E8F5E9] hover:bg-[#C8E6C9] text-[#2E7D32] text-sm font-bold rounded-lg transition-colors"
                >
                  {avatarUploading ? 'Uploading...' : 'Change Photo'}
                </button>
                <p className="text-xs text-[#717171] mt-1 font-medium">
                  JPG, GIF or PNG. Max size 10MB.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-[#263238] mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#263238] mb-1.5">Email</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#263238] mb-1.5">Mobile Number</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+1-555-0100"
                  className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#263238] mb-1.5">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#263238] mb-1.5">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#263238] mb-1.5">Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street address"
                  className="w-full bg-[#F5F7FA] border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#263238] focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]/20 focus:border-[#4CAF4F]"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-bold text-[#717171] hover:bg-slate-100 rounded-lg transition-colors"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-[#4CAF4F] hover:bg-[#388E3C] text-white rounded-lg text-sm font-extrabold shadow-sm hover:shadow-md transition-all active:scale-95"
              >
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Password */}
        {tab === 'password' && (
          <form onSubmit={handleChangePassword} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-xs font-semibold shadow-xs"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Security & Storage */}
        {tab === 'security' && (
          <div className="p-6 space-y-5">
            {/* Storage Quota info */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-100 text-blue-600">
                  <HardDrive className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Vault Cloud Quota</h4>
                  <p className="text-[11px] text-slate-500">
                    Allocated: {((profile?.storage_quota || 10737418240) / (1024 * 1024 * 1024)).toFixed(0)} GB High-Speed Encrypted Storage
                  </p>
                </div>
              </div>
            </div>

            {/* Account Details */}
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Account Role</span>
                <span className="font-semibold uppercase text-blue-600">{profile?.role || 'user'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Account Status</span>
                <span className="font-semibold text-emerald-600">Active</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Member Since</span>
                <span className="font-semibold text-slate-800">
                  {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Today'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Supabase RLS Protection</span>
                <span className="font-semibold text-emerald-600">Strictly Enforced</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-slate-900 text-white rounded-full text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
