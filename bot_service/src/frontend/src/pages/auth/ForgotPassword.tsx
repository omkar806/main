import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { forgotPassword } from '../../api/auth';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setMsg(null); setLoading(true);
    try {
      const data = await forgotPassword({ email });
      setMsg(data.message || 'If the email exists, a reset link was sent.');
    } catch (e: any) {
      setError(formatError(e, 'Request failed'));
    } finally { setLoading(false); }
  };

  function formatError(err: any, fallback: string) {
    const data = err?.response?.data; const detail = data?.detail ?? data?.message ?? data?.error;
    if (!detail) return fallback;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) return detail.map(d=>typeof d==='string'?d:(d?.loc? `${d.loc.join?d.loc.join('.') : d.loc}: ${d.msg}`: d?.msg || JSON.stringify(d))).join('; ');
    if (typeof detail === 'object') return detail.msg || JSON.stringify(detail);
    return fallback;
  }

  return (
    <AuthLayout title="Forgot Password" subtitle="We will send you a reset link">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
        {error && <div className="text-sm text-red-400">{error}</div>}
        {msg && <div className="text-sm text-emerald-400">{msg}</div>}
        <Button type="submit" loading={loading} className="w-full">Send Link</Button>
        <div className="text-xs text-neutral-400 text-center"><Link to="/login" className="hover:text-neutral-200">Back to login</Link></div>
      </form>
    </AuthLayout>
  );
}
