import { api } from './client';

export interface LoginPayload { username: string; password: string; scopes?: string[] }
export interface RegisterPayload { email: string; password: string; full_name?: string }
export interface ForgotPasswordPayload { email: string }

export async function login(data: LoginPayload) {
  const form = new URLSearchParams();
  form.append('username', data.username);
  form.append('password', data.password);
  if (data.scopes?.length) form.append('scope', data.scopes.join(' '));
  // IMPORTANT: no leading slash so baseURL path prefix (/v1/api) is preserved
  const resp = await api.post('token', form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  return resp.data;
}

export async function register(data: RegisterPayload) {
  // Use email verification registration endpoint if backend expects multipart/formData adapt accordingly
  const resp = await api.post('user/register-with-verification', data);
  return resp.data;
}

export async function forgotPassword(data: ForgotPasswordPayload) {
  const resp = await api.post('user/forgot-password', data);
  return resp.data;
}
