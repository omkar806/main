import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { resetPasswordWithToken } from '../../api/users';
import { formatApiError } from '../../utils/apiErrors';
import { Button } from '../../components/ui/Button';

export default function ResetPasswordToken() {
  const [params] = useSearchParams();
  const tokenParam = params.get('token') || '';
  const [token, setToken] = useState(tokenParam);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null); setMsg(null); setLoading(true);
    try {
      const data = await resetPasswordWithToken({ token, new_password: password });
      setMsg(data.message || 'Password reset successfully. You can now log in.');
    } catch (e: any) { setError(formatApiError(e, 'Reset failed')); }
    finally { setLoading(false); }
  };

  return (
    <AuthLayout title="Reset Password" subtitle="Enter new password with your token">
      <form onSubmit={submit} className="space-y-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-neutral-300 font-medium">Token</span>
          <input value={token} onChange={e=>setToken(e.target.value)} required className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-neutral-300 font-medium">New Password</span>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition" />
        </label>
        {error && <div className="text-sm text-red-400">{error}</div>}
        {msg && <div className="text-sm text-emerald-400">{msg}</div>}
        <Button type="submit" loading={loading} className="w-full">Reset</Button>
        <div className="text-xs text-neutral-400 text-center"><Link to="/login" className="hover:text-neutral-200">Back to login</Link></div>
      </form>
    </AuthLayout>
  );
}
