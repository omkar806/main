import { api } from './client';
import type { AxiosError } from 'axios';

export interface InvitePayload { email: string; role_id: number }
export interface UpdateUserPayload { full_name?: string; password?: string }
export interface AdminUpdateUserPayload extends UpdateUserPayload { role_id?: number; is_active?: boolean }

// No leading slashes so configured baseURL path prefix is honored
// Backend originally exposed /user/me. User requested using plural form ("/users") for details.
// To be resilient across backend refactors we attempt plural-first (/users/me) then singular fallback.
async function tryPluralThenSingular<T>(method: 'get'|'put'|'delete', data?: any) {
  const exec = async (path: string) => {
    if (method === 'get') return api.get(path);
    if (method === 'put') return api.put(path, data);
    return api.delete(path);
  };
  try {
    return await exec('users/me');
  } catch (e) {
    const err = e as AxiosError;
    if (err.response && [404,405].includes(err.response.status)) {
      // Fallback to legacy singular route
      return await exec('user/me');
    }
    throw e;
  }
}

export async function getMe() {
  const response = await tryPluralThenSingular('get');
  return enhanceUserWithRole(response.data);
}
export async function updateCurrentUser(data: UpdateUserPayload) {
  const response = await tryPluralThenSingular('put', data);
  return enhanceUserWithRole(response.data);
}
export async function deleteCurrentUser() {
  const response = await tryPluralThenSingular('delete');
  return enhanceUserWithRole(response.data);
}

// Admin user management
export async function adminDeleteUser(email: string) { 
  const response = await api.delete('delete_user', { params: { email } });
  return enhanceUserWithRole(response.data);
}
export async function adminUpdateUser(params: { current_email: string; current_user_id: number; data: { role?: string; role_id?: number; is_active?: boolean; password?: string } }) {
  const { current_email, current_user_id } = params;
  // Backend expects role_id in body (UserUpdateRequestWithRole)
  // Accept either role_id directly or role name (we'll find id)
  let { role_id, role, is_active, password } = params.data;
  if (!role_id && role) {
    // Find role id from ROLE_MAP (reverse lookup)
    const found = Object.entries(ROLE_MAP).find(([, name]) => name === role);
    if (found) role_id = parseInt(found[0]);
  }
  const payload: AdminUpdateUserPayload = { role_id, is_active, password };
  const response = await api.put('user/update', payload, { params: { current_email, current_user_id } });
  return enhanceUserWithRole(response.data);
}

export async function adminResetPassword(email: string, newPassword: string) {
	const response = await api.put('user/reset_password', null, { 
		params: { email, new_password: newPassword } 
	});
	return enhanceUserWithRole(response.data);
}

// Server-side filtering & sorting (see backend UsersRequest model)
export interface UsersQueryParams {
	page?: number; // 1-based
	page_size?: number;
	email?: string; // substring search (backend should handle like filter or exact; adjust as needed)
	is_active?: boolean;
	sort_by?: 'id' | 'email' | 'created_at' | 'updated_at';
	sort_order?: 'asc' | 'desc';
}

export async function getUsers(params?: UsersQueryParams) {
  const response = await api.get('users', { params });
  const data = response.data;
  
  // Enhance users with role names
  if (data.users && Array.isArray(data.users)) {
    data.users = data.users.map(enhanceUserWithRole);
  }
  
  return data;
}
export async function inviteUser(data: InvitePayload) { return (await api.post('user/invite', data)).data; }

// Direct user creation (admin endpoint that expects form data/query params)
export interface CreateUserPayload { email: string; password: string; role?: string }
export async function createUser(data: CreateUserPayload) { 
  // Backend endpoint defined with Depends(UserCreateRequest) where fields are parsed from query/body.
  // We standardize on query params (FastAPI will accept them) to avoid form encoding issues.
  const params: any = { email: data.email, password: data.password };
  // If backend later supports role_id we could map role name to id here.
  const response = await api.post('create_user', null, { params });
  return enhanceUserWithRole(response.data);
}

// Roles APIs
export interface RoleCreatePayload { name: string; description?: string }
export interface RoleQuery { name?: string }
export async function getRoles(params?: RoleQuery) { 
  const response = await api.get('roles', { params });
  const data = response.data;
  
  // Update role mapping when we fetch roles
  if (data.roles && Array.isArray(data.roles)) {
    updateRoleMap(data.roles);
  }
  
  return data;
}
export async function createRole(data: RoleCreatePayload) { return (await api.post('roles', data)).data; }
export async function deleteRole(name: string) { return (await api.delete('roles', { params: { name } })).data; }

// Invitation & token-based flows
export interface AcceptInvitationPayload { token: string; password: string; full_name?: string }
export interface VerifyEmailPayload { token: string }
export interface ResetPasswordTokenPayload { token: string; new_password: string }
export async function acceptInvitation(data: AcceptInvitationPayload) { return (await api.post('user/accept-invitation', data)).data; }
export async function verifyEmail(data: VerifyEmailPayload) { return (await api.post('user/verify-email', data)).data; }
export async function resetPasswordWithToken(data: ResetPasswordTokenPayload) { return (await api.post('user/reset-password-with-token', data)).data; }
export async function getInvitationDetails(token: string) { return (await api.get(`user/invitation/${token}`)).data; }

// Type definitions for responses
export interface User {
  id: number;
  email: string;
  full_name?: string;
  role?: string; // String role name (for backward compatibility)
  role_id?: number; // Numeric role ID from API
  is_active: boolean;
  is_email_verified?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Role {
  id?: number;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UserListResponse {
  users: User[];
  total: number;
  page: number;
  page_size: number;
}

export interface RoleListResponse {
  roles: Role[];
  total?: number;
}

export interface InvitationDetails {
  email: string;
  role: string;
  invited_by: string;
  created_at: string;
  expires_at?: string;
}

// Role mapping utility - will be populated dynamically
let ROLE_MAP: { [key: number]: string } = {
  1: 'transcriber',
  2: 'admin', 
  19: 'member'
};

// Function to update role map from API response
export const updateRoleMap = (roles: Role[]) => {
  const newMap: { [key: number]: string } = {};
  roles.forEach(role => {
    if (role.id) {
      newMap[role.id] = role.name;
    }
  });
  ROLE_MAP = { ...ROLE_MAP, ...newMap };
};

// Utility function to get role name from role_id
export const getRoleName = (roleId?: number): string => {
  if (!roleId) return 'user';
  return ROLE_MAP[roleId] || 'user';
};

// Utility to enhance user object with role name
export const enhanceUserWithRole = (user: any): User => {
  return {
    ...user,
    role: user.role || getRoleName(user.role_id)
  };
};

