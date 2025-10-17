import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { inviteUser, getRoles } from '../../api/users';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuthBootstrap } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export default function InviteUser() {
  useAuthBootstrap();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch available roles
  const { data: rolesData, isLoading: rolesLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => getRoles(),
  });
  const availableRoles = rolesData?.roles || rolesData?.data || [];

  // Set default role when roles are loaded
  useEffect(() => {
    if (availableRoles.length > 0 && !role) {
      // Try to find 'user' or 'member' role, otherwise use first available role
      const defaultRole = availableRoles.find((r: any) => r.name === 'user' || r.name === 'member') || availableRoles[0];
      setRole(defaultRole.name);
    }
  }, [availableRoles, role]);

  function formatError(err: any): string {
    const fallback = 'Failed to send invite';
    const data = err?.response?.data;
    const detail = data?.detail ?? data?.message ?? data?.error;
    if (!detail) return fallback;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
      return detail.map((d) => {
        if (!d) return '';
        if (typeof d === 'string') return d;
        // Pydantic style {loc, msg, type, input}
        if (d.msg) {
          const loc = Array.isArray(d.loc) ? d.loc.join('.') : d.loc;
          return loc ? `${loc}: ${d.msg}` : d.msg;
        }
        return JSON.stringify(d);
      }).filter(Boolean).join('; ');
    }
    if (typeof detail === 'object') {
      if (detail.msg) return detail.msg;
      try { return JSON.stringify(detail); } catch { return fallback; }
    }
    return fallback;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null); setMsg(null);
    try {
      // Find the role ID from the selected role name
      const selectedRole = availableRoles.find((r: any) => r.name === role);
      if (!selectedRole || !selectedRole.id) {
        throw new Error(`Role '${role}' not found or missing ID`);
      }
      
      const data = await inviteUser({ email, role_id: selectedRole.id });
      setMsg(data.message || `Invitation sent to ${email} with role: ${role}`);
      setEmail('');
      // Reset to default role
      const defaultRole = availableRoles.find((r: any) => r.name === 'user' || r.name === 'member') || availableRoles[0];
      setRole(defaultRole?.name || '');
    } catch (e: any) {
      setError(formatError(e));
    } finally { setLoading(false); }
  };

  return (
    <DashboardLayout>
      {/* Added mx-auto to center the invite user form container */}
      <div className="max-w-md space-y-6 mx-auto">
        <div>
          <h1 className="text-2xl font-semibold mb-2 text-neutral-900 dark:text-white">Invite User</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Send an invitation to a new user with a specific role.</p>
        </div>
        
        <form onSubmit={submit} className="space-y-4 bg-white dark:bg-neutral-900/40 border border-neutral-200 dark:border-neutral-800 rounded-lg p-6 shadow-sm">
          <Input 
            label="Email" 
            type="email" 
            value={email} 
            onChange={e=>setEmail(e.target.value)} 
            required 
            placeholder="user@example.com"
          />
          
          <label className="flex flex-col gap-1 text-sm w-full">
            <span className="text-neutral-700 dark:text-neutral-300 font-medium">Role</span>
            {rolesLoading ? (
              <div className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-900 px-3 py-2 text-neutral-500 dark:text-neutral-400">Loading roles...</div>
            ) : (
              <select 
                value={role} 
                onChange={e=>setRole(e.target.value)} 
                className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                disabled={availableRoles.length === 0}
              >
                {availableRoles.length > 0 ? (
                  availableRoles.map((r: any) => (
                    <option key={r.name} value={r.name}>{r.name} {r.description && `- ${r.description}`}</option>
                  ))
                ) : (
                  <option value="">No roles available</option>
                )}
              </select>
            )}
            {availableRoles.length === 0 && !rolesLoading && (
              <p className="text-xs text-red-600 dark:text-red-500">No roles found. Please contact your administrator to create roles first.</p>
            )}
          </label>
          
          {error && <div className="text-sm text-danger-500 p-3 bg-danger-500/10 border border-danger-500/20 rounded">{error}</div>}
          {msg && <div className="text-sm text-success-500 p-3 bg-success-500/10 border border-success-500/20 rounded">{msg}</div>}
          
          <Button 
            type="submit" 
            loading={loading} 
            disabled={availableRoles.length === 0 || !role || !email} 
            className="w-full"
          >
            Send Invite
          </Button>
        </form>
        
        <div className="text-xs text-neutral-600 dark:text-neutral-500 space-y-1">
          <p>• The invited user will receive an email with a link to create their account</p>
          <p>• They will be assigned the selected role upon account creation</p>
          <p>• Invitation links expire after a certain period (check with admin)</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
