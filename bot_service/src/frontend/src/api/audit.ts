import { api } from './client';

export interface AuditLog {
  id: number;
  request_id: string;
  user_id?: number;
  user_email?: string;
  target_id?: number;
  action_type: 'read' | 'write' | 'delete' | 'get';
  target_type: 'user' | 'role' | 'audit_log' | 'invitation';
  status: 'attempted' | 'success' | 'failed';
  ip_address?: string;
  detail?: string;
  created_at: string;
  updated_at?: string;
}

export interface AuditLogQueryParams {
  page?: number; // 1-based pagination
  page_size?: number;
  user_id?: number;
  action_type?: string;
  target_type?: string;
  status?: string;
  start_date?: string; // ISO 8601 format
  end_date?: string; // ISO 8601 format
  sort_by?: 'id' | 'created_at' | 'user_id' | 'action_type';
  sort_order?: 'asc' | 'desc';
}

export interface AuditLogListResponse {
  audit_logs: AuditLog[];
  total_count: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

// Get all audit logs (admin only) -> Backend endpoint: GET /audit/logs
// Note: Only accessible for roles ["admin"]. Pagination is 0-based.
export async function getAuditLogs(params?: AuditLogQueryParams): Promise<AuditLogListResponse> {
  const response = await api.get('audit/logs', { params });
  return response.data;
}

// Get audit logs for a specific user (member/admin) -> Backend endpoint: GET /users/audit/logs?user_id=<>...
// The backend currently ignores a provided user_id for non-admin users and uses the authenticated user id internally,
// but we still send it explicitly for clarity and future-proofing.
export async function getUserAuditLogs(userId: number, params?: AuditLogQueryParams): Promise<AuditLogListResponse> {
  const mergedParams = { ...(params || {}), user_id: userId };
  const response = await api.get('users/audit/logs', { params: mergedParams });
  return response.data;
}

// Utility function to format action type for display
export const formatActionType = (actionType: string): string => {
  return actionType.charAt(0).toUpperCase() + actionType.slice(1);
};

// Utility function to format target type for display
export const formatTargetType = (targetType: string): string => {
  return targetType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
};

// Utility function to get status color
export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'success':
      return 'text-green-400';
    case 'failed':
      return 'text-red-400';
    case 'attempted':
      return 'text-yellow-400';
    default:
      return 'text-neutral-400';
  }
};

// Utility function to get action type color
export const getActionTypeColor = (actionType: string): string => {
  switch (actionType) {
    case 'read':
    case 'get':
      return 'text-blue-400';
    case 'write':
      return 'text-green-400';
    case 'delete':
      return 'text-red-400';
    default:
      return 'text-neutral-400';
  }
};