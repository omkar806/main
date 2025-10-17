import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { acceptInvitation } from '../../api/users';
import { register } from '../../api/auth';

export default function Register() {
  const [searchParams] = useSearchParams();
  const invitationToken = searchParams.get('token');
  const [form, setForm] = useState({ 
    email: '', 
    password: '', 
    full_name: '', 
    token: invitationToken || '' 
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  
  // Determine if this is invitation-based registration
  const isInvitationMode = !!invitationToken;
  
  // Update token if URL parameter changes
  useEffect(() => {
    if (invitationToken && invitationToken !== form.token) {
      setForm(f => ({ ...f, token: invitationToken }));
    }
  }, [invitationToken, form.token]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); setMsg(null); setLoading(true);
    
    try {
      if (isInvitationMode && form.token) {
        // Use invitation acceptance endpoint with JSON body
        const data = await acceptInvitation({
          token: form.token,
          password: form.password,
          full_name: form.full_name || undefined
        });
        setMsg(data.message || 'Account created successfully! You can now login.');
        setTimeout(() => navigate('/login', { 
          state: { message: 'Account created successfully. Please login with your credentials.' } 
        }), 1800);
      } else {
        // Use regular registration endpoint
        const data = await register({
          email: form.email,
          password: form.password,
          full_name: form.full_name || undefined
        });
        setMsg(data.message || 'Verification email sent (if backend enabled).');
        setTimeout(() => navigate('/login'), 1800);
      }
    } catch (e: any) {
      setError(formatError(e, isInvitationMode ? 'Invitation acceptance failed' : 'Registration failed'));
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
    <AuthLayout 
      title={isInvitationMode ? "Accept Invitation" : "Create Account"} 
      subtitle={isInvitationMode ? "Complete your account setup" : "Register to get started"}
    >
      <form onSubmit={submit} className="space-y-4">
        {isInvitationMode && (
          <Input 
            label="Invitation Token" 
            value={form.token} 
            onChange={e=>setForm(f=>({...f, token:e.target.value}))} 
            required 
            placeholder="Invitation token from email"
            className="font-mono text-xs"
          />
        )}
        <Input 
          label="Full Name" 
          value={form.full_name} 
          onChange={e=>setForm(f=>({...f, full_name:e.target.value}))} 
          placeholder={isInvitationMode ? "Enter your full name (optional)" : "Enter your full name"}
        />
        {!isInvitationMode && (
          <Input 
            label="Email" 
            type="email" 
            value={form.email} 
            onChange={e=>setForm(f=>({...f, email:e.target.value}))} 
            required 
            placeholder="Enter your email address"
          />
        )}
        <Input 
          label="Password" 
          type="password" 
          value={form.password} 
          onChange={e=>setForm(f=>({...f, password:e.target.value}))} 
          required 
          placeholder={isInvitationMode ? "Choose a secure password" : "Choose a password"}
        />
        {error && <div className="text-sm text-red-400 p-3 bg-red-400/10 border border-red-400/20 rounded">{error}</div>}
        {msg && <div className="text-sm text-emerald-400 p-3 bg-emerald-400/10 border border-emerald-400/20 rounded">{msg}</div>}
        <Button type="submit" loading={loading} className="w-full">
          {isInvitationMode ? 'Accept Invitation' : 'Register'}
        </Button>
        <div className="text-xs text-neutral-400 text-center">
          Already have an account? <Link to="/login" className="hover:text-neutral-200 underline">Login</Link>
          {isInvitationMode && (
            <><br />Need help? Contact your administrator</>
          )}
        </div>
      </form>
    </AuthLayout>
  );
}
