import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { useAuthBootstrap } from '../hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import { getMe, getRoles } from '../api/users';
import { formatApiError } from '../utils/apiErrors';
import UserAuditLogs from './UserAuditLogs';

export default function UserManagement() {
  useAuthBootstrap();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'activity'>('overview');

  // Fetch user details (with fresh data)
  const { data: userData, isLoading: userLoading } = useQuery({
    queryKey: ['user-me'],
    queryFn: () => getMe(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch available roles for display
  const { data: rolesData } = useQuery({
    queryKey: ['roles'],
    queryFn: () => getRoles(),
    enabled: user?.role === 'admin', // Only fetch if admin
  });

  const currentUser = userData || user;
  const roles = rolesData?.roles || rolesData?.data || [];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-semibold mb-2">User Management</h1>
          <p className="text-sm text-neutral-400">
            {user?.role === 'admin' 
              ? 'View and manage user accounts and permissions'
              : 'View your account information and permissions'
            }
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-neutral-800">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'overview'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-neutral-400 hover:text-neutral-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('activity')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'activity'
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-neutral-400 hover:text-neutral-300'
              }`}
            >
              Activity & Permissions
            </button>
          </nav>
        </div>

        {/* Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Current User Info */}
            <div className="bg-neutral-900/40 border border-neutral-800 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Account Overview</h2>
                {userLoading && (
                  <div className="text-xs text-neutral-400">Refreshing...</div>
                )}
              </div>
              
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-neutral-400 uppercase tracking-wide">Email</label>
                    <div className="text-sm text-neutral-100">{currentUser?.email || '—'}</div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-neutral-400 uppercase tracking-wide">Full Name</label>
                    <div className="text-sm text-neutral-100">{currentUser?.full_name || 'Not provided'}</div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-neutral-400 uppercase tracking-wide">Account Status</label>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${currentUser?.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
                      <span className={`text-sm ${currentUser?.is_active ? 'text-green-400' : 'text-red-400'}`}>
                        {currentUser?.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-neutral-400 uppercase tracking-wide">Role</label>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        currentUser?.role === 'admin' 
                          ? 'bg-purple-600/20 text-purple-400 border border-purple-600/30'
                          : 'bg-blue-600/20 text-blue-400 border border-blue-600/30'
                      }`}>
                        {currentUser?.role || 'user'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-neutral-400 uppercase tracking-wide">Member Since</label>
                    <div className="text-sm text-neutral-100">
                      {currentUser?.created_at ? new Date(currentUser.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : '—'}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-neutral-400 uppercase tracking-wide">Last Updated</label>
                    <div className="text-sm text-neutral-100">
                      {currentUser?.updated_at ? new Date(currentUser.updated_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : '—'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-neutral-900/40 border border-neutral-800 rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <button
                  onClick={() => navigate('/profile')}
                  className="flex items-center gap-3 p-3 bg-neutral-800/50 hover:bg-neutral-800 border border-neutral-700 rounded-lg transition-colors w-full text-left"
                >
                  <div className="w-8 h-8 bg-indigo-600/20 rounded-lg flex items-center justify-center">
                    <span className="material-icons text-indigo-400">person</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-neutral-200">Edit Profile</div>
                    <div className="text-xs text-neutral-400">Update your information</div>
                  </div>
                </button>
                
                {user?.role === 'admin' && (
                  <>
                    <button
                      onClick={() => navigate('/admin/users')}
                      className="flex items-center gap-3 p-3 bg-neutral-800/50 hover:bg-neutral-800 border border-neutral-700 rounded-lg transition-colors w-full text-left"
                    >
                      <div className="w-8 h-8 bg-purple-600/20 rounded-lg flex items-center justify-center">
                        <span className="material-icons text-purple-400">group</span>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-neutral-200">Manage Users</div>
                        <div className="text-xs text-neutral-400">View and edit user accounts</div>
                      </div>
                    </button>
                    
                    <button
                      onClick={() => navigate('/admin/invite')}
                      className="flex items-center gap-3 p-3 bg-neutral-800/50 hover:bg-neutral-800 border border-neutral-700 rounded-lg transition-colors w-full text-left"
                    >
                      <div className="w-8 h-8 bg-green-600/20 rounded-lg flex items-center justify-center">
                        <span className="material-icons text-green-400">mail_outline</span>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-neutral-200">Invite User</div>
                        <div className="text-xs text-neutral-400">Send invitations</div>
                      </div>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="space-y-6">
            {/* Role Information */}
            <div className="bg-neutral-900/40 border border-neutral-800 rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4">Role & Permissions</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-neutral-400 uppercase tracking-wide">Current Role</label>
                  <div className="flex items-center gap-3 mt-1">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      currentUser?.role === 'admin' 
                        ? 'bg-purple-600/20 text-purple-400 border border-purple-600/30'
                        : 'bg-blue-600/20 text-blue-400 border border-blue-600/30'
                    }`}>
                      {currentUser?.role || 'user'}
                    </span>
                  </div>
                </div>
                
                <div>
                  <label className="text-xs font-medium text-neutral-400 uppercase tracking-wide">Permissions</label>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full" />
                      <span className="text-sm text-neutral-300">View own profile</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full" />
                      <span className="text-sm text-neutral-300">Update own profile</span>
                    </div>
                    {currentUser?.role === 'admin' && (
                      <>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full" />
                          <span className="text-sm text-neutral-300">Manage all users</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full" />
                          <span className="text-sm text-neutral-300">Manage roles</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full" />
                          <span className="text-sm text-neutral-300">Send invitations</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-green-500 rounded-full" />
                          <span className="text-sm text-neutral-300">Reset user passwords</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* System Roles (if admin) */}
            {user?.role === 'admin' && roles.length > 0 && (
              <div className="bg-neutral-900/40 border border-neutral-800 rounded-lg p-6">
                <h2 className="text-lg font-semibold mb-4">Available System Roles</h2>
                <div className="grid gap-3">
                  {roles.map((role: any) => (
                    <div key={role.name} className="flex items-center justify-between p-3 bg-neutral-800/30 rounded-lg border border-neutral-700">
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          role.name === 'admin' 
                            ? 'bg-purple-600/20 text-purple-400'
                            : 'bg-blue-600/20 text-blue-400'
                        }`}>
                          {role.name}
                        </span>
                        <div>
                          <div className="text-sm font-medium text-neutral-200">{role.name}</div>
                          <div className="text-xs text-neutral-400">{role.description || 'No description'}</div>
                        </div>
                      </div>
                      {currentUser?.role === role.name && (
                        <span className="text-xs text-green-400 font-medium">Current</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Activity */}
            <UserAuditLogs />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}