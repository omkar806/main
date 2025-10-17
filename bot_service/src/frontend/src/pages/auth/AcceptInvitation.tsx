import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { acceptInvitation, getInvitationDetails, InvitationDetails } from '../../api/users';
import { formatApiError } from '../../utils/apiErrors';
import { Button } from '../../components/ui/Button';

export default function AcceptInvitation() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const tokenParam = params.get('token') || '';
  const [token, setToken] = useState(tokenParam);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Fetch invitation details when token is available
  const { data: invitationData, isLoading: loadingInvitation, error: invitationError } = useQuery({
    queryKey: ['invitation', token],
    queryFn: () => getInvitationDetails(token),
    enabled: !!token && token.length > 10, // Only query if token looks valid
    retry: false,
  });

  const invitationDetails: InvitationDetails | null = invitationData || null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setError(null); 
    setMsg(null); 
    
    // Validate inputs
    if (!token.trim()) {
      setError('Invitation token is required');
      return;
    }
    
    if (!password.trim()) {
      setError('Password is required');
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setLoading(true);
    
    try {
      const data = await acceptInvitation({ token, password, full_name: fullName || undefined });
      setMsg(data.message || 'Account created successfully! You can now login.');
      
      // Redirect to login after success
      setTimeout(() => {
        navigate('/login', { 
          state: { 
            message: 'Account created successfully. Please login with your credentials.',
            email: invitationDetails?.email 
          }
        });
      }, 2000);
    } catch (e: any) { 
      setError(formatApiError(e, 'Failed to accept invitation')); 
    } finally { 
      setLoading(false); 
    }
  };

  // Check if invitation has expired
  const isExpired = invitationDetails?.expires_at && new Date(invitationDetails.expires_at) < new Date();

  return (
    <AuthLayout title="Accept Invitation" subtitle="Complete your account setup">
      <div className="space-y-6">
        {/* Invitation Details */}
        {loadingInvitation && (
          <div className="p-4 bg-neutral-900/40 border border-neutral-800 rounded-lg">
            <div className="text-sm text-neutral-400">Loading invitation details...</div>
          </div>
        )}
        
        {invitationError && (
          <div className="p-4 bg-red-900/20 border border-red-800/30 rounded-lg">
            <div className="text-sm text-red-400">
              Invalid or expired invitation token. Please check the link in your email or contact your administrator.
            </div>
          </div>
        )}
        
        {invitationDetails && !isExpired && (
          <div className="p-4 bg-green-900/20 border border-green-800/30 rounded-lg space-y-2">
            <h3 className="text-sm font-semibold text-green-400">Invitation Details</h3>
            <div className="text-sm space-y-1">
              <div><span className="text-neutral-400">Email:</span> <span className="text-neutral-100">{invitationDetails.email}</span></div>
              <div><span className="text-neutral-400">Role:</span> <span className="text-neutral-100 capitalize">{invitationDetails.role}</span></div>
              <div><span className="text-neutral-400">Invited by:</span> <span className="text-neutral-100">{invitationDetails.invited_by}</span></div>
              {invitationDetails.expires_at && (
                <div><span className="text-neutral-400">Expires:</span> <span className="text-neutral-100">{new Date(invitationDetails.expires_at).toLocaleDateString()}</span></div>
              )}
            </div>
          </div>
        )}
        
        {invitationDetails && isExpired && (
          <div className="p-4 bg-red-900/20 border border-red-800/30 rounded-lg">
            <div className="text-sm text-red-400">
              This invitation has expired. Please contact your administrator for a new invitation.
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={submit} className="space-y-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-neutral-300 font-medium">Invitation Token</span>
            <input 
              value={token} 
              onChange={e=>setToken(e.target.value)} 
              required 
              className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition font-mono text-xs"
              placeholder="Paste invitation token from email"
            />
          </label>
          
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-neutral-300 font-medium">Full Name</span>
            <input 
              value={fullName} 
              onChange={e=>setFullName(e.target.value)} 
              className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition" 
              placeholder="Enter your full name (optional)"
            />
          </label>
          
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-neutral-300 font-medium">Password</span>
            <input 
              type="password" 
              value={password} 
              onChange={e=>setPassword(e.target.value)} 
              required 
              className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition" 
              placeholder="Choose a secure password"
            />
            <p className="text-xs text-neutral-500">Minimum 6 characters</p>
          </label>
          
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-neutral-300 font-medium">Confirm Password</span>
            <input 
              type="password" 
              value={confirmPassword} 
              onChange={e=>setConfirmPassword(e.target.value)} 
              required 
              className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition" 
              placeholder="Confirm your password"
            />
          </label>
          
          {error && <div className="text-sm text-red-400 p-3 bg-red-400/10 border border-red-400/20 rounded">{error}</div>}
          {msg && <div className="text-sm text-emerald-400 p-3 bg-emerald-400/10 border border-emerald-400/20 rounded">{msg}</div>}
          
          <Button 
            type="submit" 
            loading={loading} 
            className="w-full" 
            disabled={isExpired || !!invitationError}
          >
            {loading ? 'Creating Account...' : 'Accept Invitation'}
          </Button>
          
          <div className="text-xs text-neutral-400 text-center space-y-1">
            <p>Already have an account? <Link to="/login" className="hover:text-neutral-200 underline">Sign in here</Link></p>
            <p>Need help? Contact your administrator</p>
          </div>
        </form>
      </div>
    </AuthLayout>
  );
}
