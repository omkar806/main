import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { createRole, deleteRole, getRoles } from '../../api/users';
import { useAuthBootstrap } from '../../hooks/useAuth';
import { formatApiError } from '../../utils/apiErrors';

export default function Roles() {
  useAuthBootstrap();
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string|null>(null);
  const [msg, setMsg] = useState<string|null>(null);
  const [deletingRole, setDeletingRole] = useState<string | null>(null);

  const { data, isLoading, error: rolesError } = useQuery({
    queryKey: ['roles'],
    queryFn: () => getRoles(),
  });
  const roles = data?.roles || data?.data || [];

  const mCreate = useMutation({
    mutationFn: () => createRole({ name: name.trim(), description: description.trim() || undefined }),
    onSuccess: () => { setMsg('Role created successfully'); setName(''); setDescription(''); qc.invalidateQueries({ queryKey: ['roles'] }); },
    onError: (e: any) => setError(formatApiError(e, 'Create failed')),
  });
  
  const mDelete = useMutation({
    mutationFn: (roleName: string) => deleteRole(roleName),
    onSuccess: () => { setMsg('Role deleted successfully'); setDeletingRole(null); qc.invalidateQueries({ queryKey: ['roles'] }); },
    onError: (e: any) => { setError(formatApiError(e, 'Delete failed')); setDeletingRole(null); },
  });

  const submit = (e: React.FormEvent) => { 
    e.preventDefault(); 
    setError(null); 
    setMsg(null); 
    
    if (!name.trim()) {
      setError('Role name is required');
      return;
    }
    
    // Check if role name already exists
    if (roles.some((r: any) => r.name.toLowerCase() === name.trim().toLowerCase())) {
      setError('A role with this name already exists');
      return;
    }
    
    mCreate.mutate(); 
  };

  const handleDelete = async (roleName: string) => {
    // Prevent deleting system roles
    if (['admin', 'user'].includes(roleName.toLowerCase())) {
      setError('Cannot delete system roles (admin, user)');
      return;
    }
    
    if (!confirm(`Are you sure you want to delete the role "${roleName}"? This action cannot be undone.`)) {
      return;
    }
    
    setDeletingRole(roleName);
    setError(null);
    setMsg(null);
    mDelete.mutate(roleName);
  };

  return (
    <DashboardLayout>
      {/* Added mx-auto to center the roles content container */}
      <div className="space-y-8 max-w-4xl mx-auto">
        <div>
          <h1 className="text-2xl font-semibold mb-2 text-neutral-900 dark:text-white">Role Management</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Create and manage user roles. Roles define what permissions users have in the system.</p>
        </div>
        
        {/* Create Role Form */}
        <div className="bg-white dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-800 rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-semibold tracking-wide text-neutral-800 dark:text-neutral-300 mb-4">Create New Role</h2>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-neutral-700 dark:text-neutral-300 font-medium">Role Name *</span>
                <input 
                  value={name} 
                  onChange={e=>setName(e.target.value)} 
                  required 
                  className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                  placeholder="e.g., moderator, editor, viewer"
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-neutral-700 dark:text-neutral-300 font-medium">Description</span>
                <input 
                  value={description} 
                  onChange={e=>setDescription(e.target.value)} 
                  className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                  placeholder="Brief description of this role"
                />
              </label>
            </div>
            
            {error && <div className="text-sm text-danger-500 p-3 bg-danger-500/10 border border-danger-500/20 rounded">{error}</div>}
            {msg && <div className="text-sm text-success-500 p-3 bg-success-500/10 border border-success-500/20 rounded">{msg}</div>}
            
            <div className="flex items-center gap-3">
              <button 
                type="submit" 
                disabled={mCreate.isPending || !name.trim()} 
                className="px-6 py-2 rounded-md bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium transition-colors text-white shadow-sm"
              >
                {mCreate.isPending ? 'Creating...' : 'Create Role'}
              </button>
              {(name || description) && (
                <button 
                  type="button" 
                  onClick={() => {setName(''); setDescription(''); setError(null); setMsg(null);}}
                  className="px-4 py-2 rounded-md bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-sm text-neutral-800 dark:text-neutral-200"
                >
                  Clear
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Existing Roles */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-wide text-neutral-800 dark:text-neutral-300">Existing Roles</h2>
            <span className="text-sm text-neutral-600 dark:text-neutral-400">{roles.length} role{roles.length !== 1 ? 's' : ''}</span>
          </div>
          
          {isLoading && <div className="text-neutral-400 text-sm">Loading roles...</div>}
          {rolesError && <div className="text-sm text-danger-500 p-3 bg-danger-500/10 border border-danger-500/20 rounded">Failed to load roles</div>}
          
          {!isLoading && !rolesError && (
            roles.length > 0 ? (
              <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400">
                    <tr>
                      <th className="text-left px-6 py-3 font-medium">Name</th>
                      <th className="text-left px-6 py-3 font-medium">Description</th>
                      <th className="text-left px-6 py-3 font-medium">Created</th>
                      <th className="text-left px-6 py-3 font-medium w-28">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roles.map((r: any) => (
                      <tr key={r.name} className="odd:bg-white even:bg-neutral-50 dark:odd:bg-neutral-950 dark:even:bg-neutral-900/60 hover:bg-neutral-100 dark:hover:bg-neutral-900/80 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-neutral-800 dark:text-neutral-100">{r.name}</span>
                            {['admin', 'user'].includes(r.name.toLowerCase()) && (
                              <span className="px-2 py-1 text-xs bg-brand-500/10 dark:bg-brand-600/20 text-brand-600 dark:text-brand-400 rounded border border-brand-500/20 dark:border-brand-500/30">System</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-neutral-600 dark:text-neutral-400">{r.description || '—'}</td>
                        <td className="px-6 py-4 text-neutral-600 dark:text-neutral-400">{r.created_at ? new Date(r.created_at).toLocaleDateString() : '—'}</td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={()=>handleDelete(r.name)} 
                            disabled={mDelete.isPending && deletingRole === r.name || ['admin', 'user'].includes(r.name.toLowerCase())}
                            className="text-xs px-3 py-1 rounded bg-danger-600 hover:bg-danger-500 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            title={['admin', 'user'].includes(r.name.toLowerCase()) ? 'Cannot delete system roles' : 'Delete role'}
                          >
                            {mDelete.isPending && deletingRole === r.name ? 'Deleting...' : 'Delete'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-neutral-500">
                <div className="text-4xl mb-4">👥</div>
                <p className="text-lg mb-2">No custom roles defined</p>
                <p className="text-sm">Create your first role to get started with role-based access control.</p>
              </div>
            )
          )}
        </div>
        
        <div className="text-xs text-neutral-600 dark:text-neutral-500 space-y-1 pt-4 border-t border-neutral-200 dark:border-neutral-800">
          <p><strong>Note:</strong> System roles (admin, user) cannot be deleted.</p>
          <p>Role names must be unique and are case-insensitive.</p>
          <p>After creating roles, you can assign them to users through the Users management page.</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
