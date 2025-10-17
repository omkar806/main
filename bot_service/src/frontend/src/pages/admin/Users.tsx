import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { getUsers, UsersQueryParams, adminDeleteUser, adminUpdateUser, adminResetPassword, getRoles, User, Role, createUser } from '../../api/users';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { useAuthBootstrap } from '../../hooks/useAuth';

export default function Users() {
  useAuthBootstrap();
  // Filters (server side)
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState(''); // '', 'true', 'false'
  const [sortBy, setSortBy] = useState<UsersQueryParams['sort_by']>('email');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // debounce search
  useEffect(()=>{
    const id = setTimeout(()=> setDebouncedSearch(search), 350);
    return ()=> clearTimeout(id);
  }, [search]);

  const queryParams: UsersQueryParams = useMemo(() => ({
    page,
    page_size: pageSize,
    email: debouncedSearch || undefined,
    is_active: activeFilter ? activeFilter === 'true' : undefined,
    sort_by: sortBy,
    sort_order: sortDir,
  }), [page, pageSize, debouncedSearch, activeFilter, sortBy, sortDir]);

  const { data, error, refetch, isLoading, isFetching } = useQuery({
    queryKey: ['users', queryParams],
    queryFn: () => getUsers(queryParams),
    keepPreviousData: true,
  });

  const users = data?.users ?? [];
  const total = data?.total ?? users.length; // fallback; ensure backend includes total
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const toggleSort = (key: UsersQueryParams['sort_by']) => {
    if (sortBy === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key); setSortDir('asc');
    }
  };
  useEffect(()=>{ refetch(); }, [refetch]);
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <UsersHeader refetch={refetch} />
  {isLoading && <div className="text-neutral-600 dark:text-neutral-400">Loading...</div>}
  {error && <div className="text-red-600 dark:text-red-400 text-sm">Failed to load users.</div>}
  <UsersCharts users={users} total={total} isLoading={isLoading} />
        <div className="space-y-3">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex flex-col">
              <label className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Search</label>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Email..." className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 text-neutral-900 dark:text-neutral-100" />
            </div>
            <div className="flex flex-col">
              <label className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Active</label>
              <select value={activeFilter} onChange={e=>setActiveFilter(e.target.value)} className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-1 text-sm text-neutral-900 dark:text-neutral-100">
                <option value="">All</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
            <div className="flex flex-col">
              <label className="text-xs text-neutral-600 dark:text-neutral-400 mb-1">Sort</label>
              <div className="flex items-center gap-2">
                <select value={sortBy} onChange={e=>setSortBy(e.target.value as any)} className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-1 text-sm text-neutral-900 dark:text-neutral-100">
                  <option value="email">Email</option>
                  <option value="created_at">Created</option>
                  <option value="updated_at">Updated</option>
                </select>
                <button onClick={()=>setSortDir(d=>d==='asc'?'desc':'asc')} type="button" className="text-xs px-2 py-1 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200">
                  {sortDir === 'asc' ? 'Asc' : 'Desc'}
                </button>
              </div>
            </div>
            {(search||activeFilter||sortBy!=='email'||sortDir!=='asc'||page!==1) && (
              <button
                onClick={()=>{setSearch('');setActiveFilter('');setSortBy('email');setSortDir('asc');setPage(1);}}
                className="text-xs px-3 py-1 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 h-8 self-end text-neutral-800 dark:text-neutral-200"
              >Reset</button>
            )}
          </div>
          <div className="overflow-x-auto border border-neutral-300 dark:border-neutral-800 rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-400">
                <tr>
                  <th className="text-left px-4 py-2 cursor-pointer select-none flex items-center gap-1" onClick={()=>toggleSort('email')}>
                    Email 
                    {sortBy==='email' && (
                      <span className="material-icons text-xs">{sortDir==='asc' ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}</span>
                    )}
                  </th>
                  <th className="text-left px-4 py-2">Role</th>
                  {/* created_at / updated_at not present in current UserResponse; keep sortable headers only if backend adds them */}
                  {/* <th ...>Created</th> */}
                  {/* <th ...>Updated</th> */}
                  <th className="text-left px-4 py-2 cursor-pointer select-none" onClick={()=>toggleSort('created_at')}>
                    Created 
                    {sortBy==='created_at' && (
                      <span className="material-icons text-xs inline">{sortDir==='asc' ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}</span>
                    )}
                  </th>
                  <th className="text-left px-4 py-2 cursor-pointer select-none" onClick={()=>toggleSort('updated_at')}>
                    Updated 
                    {sortBy==='updated_at' && (
                      <span className="material-icons text-xs inline">{sortDir==='asc' ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}</span>
                    )}
                  </th>
                  <th className="text-left px-4 py-2">Active</th>
                  <th className="text-left px-4 py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="relative min-h-[400px]">
                {/* Initial loading skeleton */}
                {isLoading && (
                  Array.from({ length: Math.min(pageSize, 8) }).map((_, i) => (
                    <tr key={`skeleton-${i}`} className="odd:bg-neutral-50 dark:odd:bg-neutral-950 even:bg-white dark:even:bg-neutral-900/60">
                      <td className="px-4 py-3"><div className="h-4 w-40 bg-neutral-300 dark:bg-neutral-800/70 rounded animate-pulse" /></td>
                      <td className="px-4 py-3"><div className="h-4 w-16 bg-neutral-300 dark:bg-neutral-800/70 rounded animate-pulse" /></td>
                      <td className="px-4 py-3"><div className="h-4 w-20 bg-neutral-300 dark:bg-neutral-800/70 rounded animate-pulse" /></td>
                      <td className="px-4 py-3"><div className="h-4 w-20 bg-neutral-300 dark:bg-neutral-800/70 rounded animate-pulse" /></td>
                      <td className="px-4 py-3"><div className="h-4 w-10 bg-neutral-300 dark:bg-neutral-800/70 rounded animate-pulse" /></td>
                      <td className="px-4 py-3"><div className="h-4 w-24 bg-neutral-300 dark:bg-neutral-800/70 rounded animate-pulse" /></td>
                    </tr>
                  ))
                )}
                {!isLoading && (
                  users.length ? (
                    <AnimatePresence initial={false}>
                      {users.map((u: any, i: number) => (
                        <motion.tr
                          key={u.id}
                          layout
                          initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }}
                          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                          exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
                          transition={{ duration: 0.35, ease: 'easeOut', delay: i * 0.025 }}
                          className="odd:bg-neutral-50 dark:odd:bg-neutral-950 even:bg-white dark:even:bg-neutral-900/60 hover:bg-neutral-100 dark:hover:bg-neutral-900/80 transition-colors"
                        >
                          <td className="px-4 py-3 font-medium break-all max-w-xs text-neutral-900 dark:text-neutral-100">{u.email}</td>
                          <td className="px-4 py-3 text-neutral-800 dark:text-neutral-200">{u.role || <span className="text-neutral-500">—</span>}</td>
                          <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400 text-xs">{u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}</td>
                          <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400 text-xs">{u.updated_at ? new Date(u.updated_at).toLocaleDateString() : '—'}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              u.is_active ? 'text-green-400 bg-green-400/10' : 'text-neutral-500 bg-neutral-500/10'
                            }`}>
                              {u.is_active ? 'Yes' : 'No'}
                            </span>
                          </td>
                          <td className="px-4 py-3"><UserRowActions u={u} refetch={refetch} /></td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  ) : (
                    <tr><td className="px-4 py-6 text-center text-neutral-500" colSpan={6}>No matching users</td></tr>
                  )
                )}
                {/* Subtle overlay when fetching new page while keeping previous data */}
                {isFetching && !isLoading && (
                  <tr className="pointer-events-none absolute inset-0">
                    <td colSpan={6} className="p-0">
                      <div className="absolute inset-0 bg-white/60 dark:bg-neutral-950/40 backdrop-blur-[1px] flex items-center justify-center">
                        <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                          <div className="h-3 w-3 rounded-full bg-indigo-500 animate-ping" />
                          Updating…
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 text-xs text-neutral-600 dark:text-neutral-400">
            <div className="flex items-center gap-2">
              <span>Showing {((page - 1) * pageSize) + 1}-{Math.min(page * pageSize, total)} of {total} users</span>
              {isFetching && <span className="text-indigo-600 dark:text-indigo-400">(updating)</span>}
            </div>
            <div className="flex items-center gap-2">
              <select value={pageSize} onChange={e=>{setPageSize(Number(e.target.value));setPage(1);}} className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-1 text-xs text-neutral-900 dark:text-neutral-100">
                {[10,25,50].map(s=><option key={s} value={s}>{s}/page</option>)}
              </select>
              <div className="flex items-center gap-1">
                <button 
                  disabled={page === 1} 
                  onClick={() => setPage(1)} 
                  className="px-2 py-1 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs text-neutral-800 dark:text-neutral-200"
                >
                  ««
                </button>
                <button 
                  disabled={page === 1} 
                  onClick={() => setPage(p => Math.max(1, p - 1))} 
                  className="px-2 py-1 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs text-neutral-800 dark:text-neutral-200"
                >
                  ‹
                </button>
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    // Show all pages if total is 5 or less
                    pageNum = i + 1;
                  } else {
                    // Show current page in the middle when possible
                    const start = Math.max(1, Math.min(totalPages - 4, page - 2));
                    pageNum = start + i;
                  }
                  
                  if (pageNum > totalPages || pageNum < 1) return null;
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`px-2 py-1 rounded text-xs min-w-[28px] transition-colors ${
                        pageNum === page
                          ? 'bg-indigo-600 text-white font-medium'
                          : 'bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-300'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button 
                  disabled={page === totalPages} 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
                  className="px-2 py-1 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs flex items-center justify-center min-w-[28px] text-neutral-800 dark:text-neutral-200"
                >
                  <span className="material-icons text-sm">chevron_right</span>
                </button>
                <button 
                  disabled={page === totalPages} 
                  onClick={() => setPage(totalPages)} 
                  className="px-2 py-1 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs flex items-center justify-center min-w-[28px] text-neutral-800 dark:text-neutral-200"
                >
                  <span className="material-icons text-sm">last_page</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

// Header with Create User modal logic
const UsersHeader: React.FC<{ refetch: () => void }> = ({ refetch }) => {
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [role, setRole] = React.useState('user');
  const [password, setPassword] = React.useState('');
  const [creating, setCreating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const { data: rolesData } = useQuery({ queryKey: ['roles'], queryFn: () => getRoles() });
  const roles: Role[] = rolesData?.roles || rolesData?.data || [];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) { setError('Email & password required'); return; }
    setCreating(true); setError(null);
    try {
      await createUser({ email: email.trim(), password: password.trim(), role });
      setOpen(false); setEmail(''); setPassword(''); refetch();
    } catch (e: any) {
      const detail = e?.response?.data?.detail;
      let msg: string;
      if (Array.isArray(detail)) {
        msg = detail.map((d:any) => {
          if (!d) return '';
          if (typeof d === 'string') return d;
          if (d.msg) {
            const loc = Array.isArray(d.loc) ? d.loc.join('.') : d.loc;
            return loc ? `${loc}: ${d.msg}` : d.msg;
          }
          return JSON.stringify(d);
        }).filter(Boolean).join('; ');
      } else if (detail && typeof detail === 'object') {
        msg = (detail.msg || detail.error || detail.message) ? (detail.msg || detail.error || detail.message) : JSON.stringify(detail);
      } else if (typeof detail === 'string') {
        msg = detail;
      } else {
        msg = 'Create failed';
      }
      setError(msg);
    } finally { setCreating(false); }
  };

  return (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">Users</h1>
      <div className="flex items-center gap-2">
        <button onClick={() => setOpen(true)} className="text-xs px-3 py-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center gap-1">
          <span className="material-icons text-sm">person_add</span>
          New User
        </button>
        <button onClick={() => refetch()} className="text-xs px-3 py-2 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 flex items-center gap-1">
          <span className="material-icons text-sm">refresh</span>
          Refresh
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <form onSubmit={submit} className="relative w-[360px] p-5 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 shadow-xl space-y-4" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
                <span className="material-icons text-base text-indigo-500">person_add</span>
                Create User
              </h2>
              <button type="button" onClick={()=>setOpen(false)} className="p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300">
                <span className="material-icons text-sm">close</span>
              </button>
            </div>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">Email</span>
              <input value={email} onChange={e=>setEmail(e.target.value)} type="email" required className="rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="user@example.com" />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">Password</span>
              <input value={password} onChange={e=>setPassword(e.target.value)} type="password" required className="rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="••••••••" />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">Role</span>
              <select value={role} onChange={e=>setRole(e.target.value)} className="rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-2 py-2 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {(roles.length?roles:[{name:'user'},{name:'admin'}] as any).map((r: Role) => <option key={r.name} value={r.name}>{r.name}</option>)}
              </select>
            </label>
            {error && <div className="text-xs text-red-600 dark:text-red-400">{error}</div>}
            <div className="flex gap-2 pt-2">
              <button type="submit" disabled={creating} className="flex-1 text-xs px-3 py-2 rounded bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium">
                {creating ? 'Creating…' : 'Create'}
              </button>
              <button type="button" onClick={()=>setOpen(false)} className="text-xs px-3 py-2 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const UserRowActions: React.FC<{ u: User; refetch: () => void }> = ({ u, refetch }) => {
  const [open, setOpen] = React.useState(false);
  const [role, setRole] = React.useState(u.role || 'user');
  const [active, setActive] = React.useState(!!u.is_active);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showPasswordReset, setShowPasswordReset] = React.useState(false);
  const [newPassword, setNewPassword] = React.useState('');
  const [resetLoading, setResetLoading] = React.useState(false);

  // Fetch available roles
  const { data: rolesData } = useQuery({
    queryKey: ['roles'],
    queryFn: () => getRoles(),
  });
  const availableRoles = rolesData?.roles || rolesData?.data || [];

  const doUpdate = async () => {
    setSaving(true); setError(null);
    try {
      // Map selected role name to role_id from fetched roles if available
      let role_id: number | undefined = undefined;
      if (rolesData?.roles) {
        const match = rolesData.roles.find((r: any) => r.name === role);
        if (match) role_id = match.id;
      }
      await adminUpdateUser({ current_email: u.email, current_user_id: u.id, data: { role, role_id, is_active: active } });
      refetch(); setOpen(false);
    } catch (e: any) { setError(e?.response?.data?.detail || 'Update failed'); }
    finally { setSaving(false); }
  };

  const doPasswordReset = async () => {
    if (!newPassword.trim()) {
      setError('Please enter a new password');
      return;
    }
    setResetLoading(true); setError(null);
    try {
      await adminResetPassword(u.email, newPassword);
      setNewPassword('');
      setShowPasswordReset(false);
      alert('Password reset successfully');
    } catch (e: any) { 
      setError(e?.response?.data?.detail || 'Password reset failed'); 
    }
    finally { setResetLoading(false); }
  };

  const doDelete = async () => {
    if (!confirm(`Delete user ${u.email}?`)) return;
    try { await adminDeleteUser(u.email); refetch(); } catch (e: any) { alert(e?.response?.data?.detail || 'Delete failed'); }
  };

  return (
    <div className="relative">
      <div className="flex gap-1">
        <button 
          onClick={()=>setOpen(o=>!o)} 
          className="text-xs px-2 py-1 rounded bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 text-neutral-800 dark:text-neutral-200" 
          title="Edit user"
          aria-label="Edit user"
        >
          <span className="material-icons text-sm">edit</span>
        </button>
        <button 
          onClick={()=>setShowPasswordReset(true)} 
          className="text-xs px-2 py-1 rounded bg-amber-600/70 hover:bg-amber-600 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500" 
          title="Reset password"
          aria-label="Reset password"
        >
          <span className="material-icons text-sm">key</span>
        </button>
        <button 
          onClick={doDelete} 
          className="text-xs px-2 py-1 rounded bg-red-600/70 hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500" 
          title="Delete user"
          aria-label="Delete user"
        >
          <span className="material-icons text-sm">delete</span>
        </button>
      </div>
      
      {/* Edit User Modal (Portal) */}
      {open && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm px-4" onClick={() => setOpen(false)}>
          <div
            className="relative w-full max-w-xl max-h-[85vh] overflow-y-auto p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`edit-user-${u.id}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id={`edit-user-${u.id}`} className="text-base font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                  <span className="material-icons text-lg text-indigo-500">manage_accounts</span>
                  Edit User
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Update role, status and account settings.</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Close edit user dialog"
              >
                <span className="material-icons text-sm">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="material-icons text-base text-neutral-400">mail</span>
                  <span className="font-medium text-neutral-700 dark:text-neutral-300">Email</span>
                </div>
                <div className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 text-sm break-all">
                  {u.email}
                </div>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="material-icons text-base text-neutral-400">fingerprint</span>
                  <span className="font-medium text-neutral-700 dark:text-neutral-300">User ID</span>
                </div>
                <div className="px-3 py-2 rounded-lg bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 text-sm">
                  {u.id}
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 font-medium text-neutral-700 dark:text-neutral-300">
                  <span className="material-icons text-base text-neutral-400">shield</span>
                  Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-sm text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {availableRoles.length > 0 ? (
                    availableRoles.map((r: Role) => (
                      <option key={r.name} value={r.name}>{r.name}</option>
                    ))
                  ) : (
                    <>
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </>
                  )}
                </select>
              </div>

              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-2 font-medium text-neutral-700 dark:text-neutral-300">
                  <span className="material-icons text-base text-neutral-400">toggle_on</span>
                  Status
                </label>
                <button
                  type="button"
                  onClick={() => setActive(a => !a)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-sm transition-colors ${active
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-600 text-green-700 dark:text-green-300'
                    : 'bg-neutral-50 dark:bg-neutral-900 border-neutral-300 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300'}`}
                >
                  <span>{active ? 'Active' : 'Inactive'}</span>
                  <span className="material-icons text-base">{active ? 'check_circle' : 'radio_button_unchecked'}</span>
                </button>
              </div>

              <div className="sm:col-span-2 pt-2">
                <div className="flex flex-wrap gap-2 items-center text-xs">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">Role: {role}</span>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-indigo-600 dark:text-indigo-300 bg-indigo-500/10 border border-indigo-500/20`}>ID: {u.id}</span>
                  <span className="text-neutral-400">•</span>
                  <span className="text-neutral-500 dark:text-neutral-400">Changes are applied immediately on save</span>
                </div>
              </div>

              {error && (
                <div className="sm:col-span-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2 flex items-start gap-2">
                  <span className="material-icons text-sm mt-0.5">error</span>
                  <div className="leading-relaxed break-words">{error}</div>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2 sticky bottom-0 bg-white dark:bg-neutral-950">
              <button
                onClick={() => setOpen(false)}
                type="button"
                className="px-4 py-2 rounded-lg bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                onClick={doUpdate}
                className="relative px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold shadow focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>, document.body)}

      {/* Password Reset Modal (Portal) */}
      {showPasswordReset && createPortal(
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 backdrop-blur-sm px-4" onClick={() => setShowPasswordReset(false)}>
          <div className="relative w-full max-w-sm p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby={`reset-user-${u.id}`}>            
            <div className="flex items-center justify-between">
              <span id={`reset-user-${u.id}`} className="text-sm font-semibold tracking-wide text-neutral-800 dark:text-neutral-300 flex items-center gap-2">
                <span className="material-icons text-base text-amber-500">key</span>
                Reset Password
              </span>
              <button onClick={()=>setShowPasswordReset(false)} className="text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800">
                <span className="material-icons text-sm">close</span>
              </button>
            </div>
            <div className="text-xs text-neutral-600 dark:text-neutral-400">
              <div><strong>User:</strong> {u.email}</div>
            </div>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-neutral-600 dark:text-neutral-400">New Password</span>
              <input 
                type="password" 
                value={newPassword} 
                onChange={e=>setNewPassword(e.target.value)} 
                className="rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                placeholder="Enter new password"
              />
            </label>
            {error && <div className="text-xs text-red-500 dark:text-red-400">{error}</div>}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button disabled={resetLoading} onClick={doPasswordReset} className="flex-1 text-xs px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-medium shadow focus:outline-none focus:ring-2 focus:ring-amber-500">
                {resetLoading ? 'Resetting…' : 'Reset Password'}
              </button>
              <button onClick={()=>{setShowPasswordReset(false); setError(null); setNewPassword('');}} className="text-xs px-4 py-2 rounded-lg bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-medium">Cancel</button>
            </div>
          </div>
        </div>, document.body)}
    </div>
  );
};

// Lightweight charts for Users page (no external dependencies)
const UsersCharts: React.FC<{ users: User[]; total: number; isLoading: boolean }> = ({ users, total, isLoading }) => {
  const metrics = React.useMemo(() => {
    const roleCounts: Record<string, number> = {};
    let active = 0, inactive = 0;
    users.forEach(u => {
      roleCounts[u.role || 'user'] = (roleCounts[u.role || 'user'] || 0) + 1;
      if (u.is_active) active++; else inactive++;
    });
    // Signup timeline last 14 days
    const days = 14;
    const msDay = 86400000;
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const buckets: { ts: number; label: string; count: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const ts = midnight - i * msDay;
      buckets.push({ ts, label: new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), count: 0 });
    }
    users.forEach(u => {
      if (!u.created_at) return;
      const ct = new Date(u.created_at).getTime();
      const diff = midnight - ct;
      if (diff >= 0 && diff < days * msDay) {
        const index = Math.floor(diff / msDay);
        const bucketIndex = days - 1 - index;
        if (buckets[bucketIndex]) buckets[bucketIndex].count += 1;
      }
    });
    const maxSignup = buckets.reduce((m, b) => Math.max(m, b.count), 0) || 1;
    return { roleCounts, active, inactive, buckets, maxSignup };
  }, [users]);

  const roleData = Object.entries(metrics.roleCounts).sort((a,b)=>b[1]-a[1]);
  const shown = users.length || 1;
  const activePct = ((metrics.active / shown) * 100).toFixed(1);
  const inactivePct = ((metrics.inactive / shown) * 100).toFixed(1);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {/* Role distribution */}
      <Card className="p-4 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-700 dark:text-neutral-300 flex items-center gap-1">
            <span className="material-icons text-sm text-indigo-500">bar_chart</span>
            Roles
          </h3>
          <span className="text-[10px] text-neutral-500 dark:text-neutral-500">{users.length} shown{total>users.length?` / ${total}`:''}</span>
        </div>
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center text-xs text-neutral-500">Loading…</div>
        ) : roleData.length === 0 ? (
          <div className="text-xs text-neutral-500">No data</div>
        ) : (
          <div className="space-y-2">
            {roleData.map(([role, count]) => {
              const pct = (count / shown) * 100;
              return (
                <div key={role} className="flex items-center gap-2">
                  <div className="w-16 text-[10px] font-medium uppercase tracking-wide text-neutral-600 dark:text-neutral-400 truncate" title={role}>{role}</div>
                  <div className="flex-1 h-3 bg-neutral-200 dark:bg-neutral-800 rounded overflow-hidden relative">
                    <div className="h-full bg-indigo-500/70 dark:bg-indigo-500" style={{ width: `${pct}%` }} />
                    <span className="absolute inset-0 flex items-center justify-end pr-1 text-[10px] font-semibold text-neutral-700 dark:text-neutral-300 mix-blend-difference">{count}</span>
                  </div>
                  <div className="w-10 text-[10px] text-right text-neutral-500 dark:text-neutral-400 tabular-nums">{pct.toFixed(1)}%</div>
                </div>
              );
            })}
          </div>
        )}
        {total>users.length && (
          <div className="mt-2 text-[10px] text-amber-600 dark:text-amber-400">Page subset</div>
        )}
      </Card>

      {/* Active vs inactive */}
      <Card className="p-4 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-700 dark:text-neutral-300 flex items-center gap-1">
            <span className="material-icons text-sm text-green-500">donut_large</span>
            Status
          </h3>
          <span className="text-[10px] text-neutral-500 dark:text-neutral-500">% share</span>
        </div>
        {users.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-neutral-500">No data</div>
        ) : (
          <div className="flex items-center gap-4">
            <div className="relative w-28 h-28">
              <div className="w-full h-full rounded-full" style={{ background: `conic-gradient(#16a34a 0% ${activePct}%, #9ca3af ${activePct}% 100%)` }} />
              <div className="absolute inset-4 rounded-full bg-white dark:bg-neutral-950 flex flex-col items-center justify-center text-[10px] text-neutral-600 dark:text-neutral-400">
                <span className="uppercase tracking-wide">Total</span>
                <span className="text-base font-bold text-neutral-800 dark:text-neutral-100">{users.length}</span>
              </div>
            </div>
            <div className="flex flex-col gap-2 flex-1">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="w-3 h-3 rounded-sm" style={{ background: '#16a34a' }} />
                <span className="flex-1 text-neutral-700 dark:text-neutral-300">Active</span>
                <span className="font-semibold tabular-nums text-neutral-800 dark:text-neutral-200">{metrics.active}</span>
                <span className="w-10 text-right tabular-nums text-neutral-500 dark:text-neutral-400">{activePct}%</span>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="w-3 h-3 rounded-sm" style={{ background: '#9ca3af' }} />
                <span className="flex-1 text-neutral-700 dark:text-neutral-300">Inactive</span>
                <span className="font-semibold tabular-nums text-neutral-800 dark:text-neutral-200">{metrics.inactive}</span>
                <span className="w-10 text-right tabular-nums text-neutral-500 dark:text-neutral-400">{inactivePct}%</span>
              </div>
            </div>
          </div>
        )}
        {total>users.length && (
          <div className="mt-2 text-[10px] text-amber-600 dark:text-amber-400">Page subset</div>
        )}
      </Card>

      {/* Signups timeline */}
      <Card className="p-4 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-700 dark:text-neutral-300 flex items-center gap-1">
            <span className="material-icons text-sm text-orange-500">timeline</span>
            Signups (14d)
          </h3>
          <span className="text-[10px] text-neutral-500 dark:text-neutral-500">Last 14 days</span>
        </div>
        <div className="flex-1 flex flex-col justify-between">
          <div className="flex items-end gap-1 h-24">
            {metrics.buckets.map((b,i)=>(
              <div key={i} className="flex-1 relative group" title={`${b.label}: ${b.count} signup(s)`}>
                <div className="w-full bg-orange-500/30 dark:bg-orange-500/20 rounded-t transition-all" style={{ height: `${(b.count/metrics.maxSignup)*100}%` }} />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 text-[9px] font-semibold text-orange-700 dark:text-orange-300 transition-opacity">{b.count}</div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[9px] uppercase tracking-wide text-neutral-500 dark:text-neutral-500 mt-1">
            <span>{metrics.buckets[0]?.label}</span>
            <span>{metrics.buckets[metrics.buckets.length-1]?.label}</span>
          </div>
        </div>
        {total>users.length && (
          <div className="mt-2 text-[10px] text-amber-600 dark:text-amber-400">Page subset</div>
        )}
      </Card>
    </div>
  );
};
