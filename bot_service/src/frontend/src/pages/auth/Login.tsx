import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { AnimatedGradientText } from '../../components/anim/AnimatedGradientText';
import { ShinyButton } from '../../components/anim/ShinyButton';
import LiquidEther from '../../components/anim/LiquidEther';
import { login } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';

export default function Login() {
  const navigate = useNavigate();
  const { setTokens } = useAuthStore();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setLoading(true);
    try {
      const data = await login({ ...form, scopes: ['profile','offline_access'] });
      setTokens(data.access_token, data.refresh_token, data.exp);
      navigate('/');
    } catch (e: any) {
      setError(formatError(e, 'Login failed'));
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
    <AuthLayout title="" subtitle="Log in to access the portal">
      <div className="h-52 w-full relative mb-6 rounded-xl overflow-hidden border border-neutral-800 bg-neutral-900/40">
        <LiquidEther autoSpeed={0.5} autoIntensity={1.6} intensity={1.3} blobCount={6} colors={['#6366f1','#8b5cf6','#ec4899','#f472b6']} />
        <div className="absolute inset-0 flex items-center justify-center">
          <AnimatedGradientText className="text-3xl md:text-4xl drop-shadow-[0_0_8px_rgba(255,255,255,0.15)]">Welcome Back</AnimatedGradientText>
        </div>
      </div>
      <div className="text-center mb-2 hidden">
        <AnimatedGradientText className="text-3xl">Welcome Back</AnimatedGradientText>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email" type="email" value={form.username} onChange={e=>setForm(f=>({...f, username:e.target.value}))} required />
        <Input label="Password" type="password" value={form.password} onChange={e=>setForm(f=>({...f, password:e.target.value}))} required />
        {error && <div className="text-sm text-red-400">{error}</div>}
        <ShinyButton type="submit" disabled={loading} className="w-full">{loading? 'Logging in...':'Login'}</ShinyButton>
        <div className="flex justify-between text-xs text-neutral-400">
          <Link to="/register" className="hover:text-neutral-200">Create account</Link>
          <Link to="/forgot-password" className="hover:text-neutral-200">Forgot password?</Link>
        </div>
      </form>
    </AuthLayout>
  );
}
