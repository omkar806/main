import React, { useState } from 'react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { useAuthBootstrap } from '../hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import { updateCurrentUser, deleteCurrentUser } from '../api/users';
import { formatApiError } from '../utils/apiErrors';

export default function Profile() {
  useAuthBootstrap();
  const { user, setUser, logout } = useAuthStore();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setSaving(true); 
    setMsg(null); 
    setError(null);
    
    // Validate password confirmation
    if (password && password !== confirmPassword) {
      setError('Passwords do not match');
      setSaving(false);
      return;
    }
    
    // Validate password strength (optional)
    if (password && password.length < 6) {
      setError('Password must be at least 6 characters long');
      setSaving(false);
      return;
    }
    
    try {
      const updateData: any = {};
      if (fullName !== user?.full_name) updateData.full_name = fullName || undefined;
      if (password) updateData.password = password;
      
      // Only make API call if there are changes
      if (Object.keys(updateData).length === 0) {
        setMsg('No changes to save');
        setSaving(false);
        return;
      }
      
      const data = await updateCurrentUser(updateData);
      setUser(data.user || data); // adapt to backend response shape
      setPassword('');
      setConfirmPassword('');
      setMsg('Profile updated successfully');
    } catch (e: any) { 
      setError(formatApiError(e, 'Update failed')); 
    } finally { 
      setSaving(false); 
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 10000); // 10 second timeout
      return;
    }
    
    if (deleteConfirmText !== user?.email) {
      setError('Please enter your email address to confirm account deletion');
      return;
    }
    
    try {
      await deleteCurrentUser();
      logout();
    } catch (e: any) {
      setError(formatApiError(e, 'Delete failed'));
    }
  };

  return (
    <DashboardLayout>
  <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold mb-2 text-neutral-900 dark:text-white">Profile Settings</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Manage your personal information and account settings.</p>
        </div>

        {/* User Info Card */}
        <div className="bg-white dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4 text-neutral-800 dark:text-neutral-200">Account Information</h2>
          <div className="grid gap-4 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-600 dark:text-neutral-400">Email:</span>
              <span className="text-neutral-800 dark:text-neutral-100">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600 dark:text-neutral-400">Role:</span>
              <span className="text-neutral-800 dark:text-neutral-100 capitalize">{user?.role || 'user'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600 dark:text-neutral-400">Account Status:</span>
              <span className={`${user?.is_active ? 'text-green-400' : 'text-red-400'}`}>
                {user?.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
            {user?.created_at && (
              <div className="flex justify-between">
                <span className="text-neutral-600 dark:text-neutral-400">Member Since:</span>
                <span className="text-neutral-800 dark:text-neutral-100">{new Date(user.created_at).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>

        {/* Update Profile Form */}
        <form onSubmit={submit} className="bg-white dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-800 rounded-lg p-6 space-y-6 shadow-sm">
          <h2 className="text-lg font-semibold text-neutral-800 dark:text-neutral-200">Update Profile</h2>
          
          <div className="grid gap-4">
            <div>
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-neutral-700 dark:text-neutral-300 font-medium">Email</span>
                <input
                  disabled
                  value={user?.email || ''}
                  className="w-full rounded-md border border-neutral-300 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-950 px-3 py-2 text-neutral-500 dark:text-neutral-400 cursor-not-allowed"
                />
              </label>
              <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">Email cannot be changed. Contact admin if needed.</p>
            </div>
            
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-neutral-700 dark:text-neutral-300 font-medium">Full Name</span>
              <input 
                value={fullName} 
                onChange={e=>setFullName(e.target.value)} 
                className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition" 
                placeholder="Enter your full name"
              />
            </label>
          </div>

          {/* Password Change Section */}
          <div className="border-t border-neutral-200 dark:border-neutral-800 pt-6">
            <h3 className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mb-4">Change Password</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-neutral-700 dark:text-neutral-300 font-medium">New Password</span>
                <input 
                  type="password" 
                  value={password} 
                  onChange={e=>setPassword(e.target.value)} 
                  placeholder="Leave blank to keep current" 
                  className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition" 
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-neutral-700 dark:text-neutral-300 font-medium">Confirm New Password</span>
                <input 
                  type="password" 
                  value={confirmPassword} 
                  onChange={e=>setConfirmPassword(e.target.value)} 
                  placeholder="Confirm new password" 
                  className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition" 
                  disabled={!password}
                />
              </label>
            </div>
            {password && (
              <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-2">Password must be at least 6 characters long.</p>
            )}
          </div>
          
          {error && <div className="text-sm text-red-400 p-3 bg-red-400/10 border border-red-400/20 rounded">{error}</div>}
          {msg && <div className="text-sm text-emerald-400 p-3 bg-emerald-400/10 border border-emerald-400/20 rounded">{msg}</div>}
          
          <div className="flex items-center gap-3">
            <button 
              type="submit" 
              disabled={saving} 
              className="px-6 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors text-white"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button 
              type="button" 
              onClick={() => {setFullName(user?.full_name || ''); setPassword(''); setConfirmPassword(''); setError(null); setMsg(null);}}
              className="px-4 py-2 rounded-md bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-sm text-neutral-800 dark:text-neutral-200 transition-colors"
            >
              Reset
            </button>
          </div>
        </form>

        {/* Danger Zone */}
        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/30 rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-4">Danger Zone</h2>
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Delete Account</h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400">Permanently delete your account and all associated data. This action cannot be undone.</p>
              </div>
              <button 
                type="button" 
                onClick={handleDelete} 
                className="px-4 py-2 rounded-md bg-red-600 hover:bg-red-500 text-sm font-medium transition-colors text-white"
              >
                {confirmDelete ? 'Confirm Delete' : 'Delete Account'}
              </button>
            </div>
            
            {confirmDelete && (
              <div className="border-t border-red-200 dark:border-red-800/30 pt-4">
                <label className="flex flex-col gap-2 text-sm">
                  <span className="text-neutral-700 dark:text-neutral-300">Type your email address to confirm:</span>
                  <input 
                    value={deleteConfirmText} 
                    onChange={e=>setDeleteConfirmText(e.target.value)}
                    placeholder={user?.email}
                    className="w-full max-w-sm rounded-md border border-red-300 dark:border-red-700 bg-white dark:bg-red-950/50 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-red-500 transition" 
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        <div className="text-xs text-neutral-600 dark:text-neutral-500 space-y-1 pt-4 border-t border-neutral-200 dark:border-neutral-800">
          <p>Your profile information is used to personalize your experience and for account identification.</p>
          <p>For security reasons, some changes may require administrator approval.</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
