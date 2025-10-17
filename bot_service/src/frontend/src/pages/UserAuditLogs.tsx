import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { 
  getUserAuditLogs, 
  AuditLog, 
  AuditLogQueryParams, 
  formatActionType, 
  formatTargetType, 
  getStatusColor,
  getActionTypeColor 
} from '../api/audit';
import { useAuthStore } from '../store/authStore';
import { DashboardLayout } from '../components/layout/DashboardLayout';

// Reusable copy button with feedback
const CopyButton: React.FC<{ value: string; label: string; small?: boolean; className?: string }> = ({ value, label, small=false, className }) => {
  const [copied, setCopied] = useState(false);
  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(value || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      // swallow - could add toast later
    }
  };
  return (
    <button
      onClick={doCopy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      title={copied ? 'Copied!' : `Copy ${label}`}
      className={`inline-flex items-center gap-1 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 ${small ? 'p-1' : 'px-2 py-1 text-[11px]'} ${className || ''} ${copied ? 'bg-green-500/20 text-green-600 dark:text-green-400' : 'bg-neutral-200 dark:bg-neutral-700 hover:bg-neutral-300 dark:hover:bg-neutral-600 text-neutral-600 dark:text-neutral-300'}`}
    >
      <span className="material-icons text-[14px]">{copied ? 'check' : 'content_copy'}</span>
      {!small && <span className="font-medium tracking-tight">{copied ? 'Copied' : 'Copy'}</span>}
      <span className="sr-only">{copied ? 'Copied' : 'Copy'} {label}</span>
    </button>
  );
};

const UserAuditLogs: React.FC = () => {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const { user } = useAuthStore();

  const [filters, setFilters] = useState<AuditLogQueryParams>({
    page: 0, // Backend uses 0-based pagination
    page_size: 10,
    sort_by: 'created_at',
    sort_order: 'desc'
  });

  const fetchUserAuditLogs = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await getUserAuditLogs(user.id, filters);
      setAuditLogs(response.audit_logs);
      setTotalCount(response.total_count);
      setCurrentPage(response.page + 1); // Convert to 1-based for UI
    } catch (err) {
      setError('Failed to fetch your activity logs');
      console.error('Error fetching user audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserAuditLogs();
  }, [filters, user?.id]);

  const handleFilterChange = (key: keyof AuditLogQueryParams, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: key === 'page' ? value - 1 : value, // Convert to 0-based for backend
      page: key !== 'page' ? 0 : value - 1 // Reset to page 0 when changing other filters
    }));
  };

  const formatDate = (dateString: string) => {
    try {
      const d = new Date(dateString);
      return d.toISOString().replace('T', ' ').replace('Z', ' UTC');
    } catch {
      return dateString;
    }
  };

  const totalPages = Math.ceil(totalCount / (filters.page_size || 10));

  const handleClearFilters = () => {
    setFilters({
      page: 0,
      page_size: filters.page_size || 10,
      sort_by: 'created_at',
      sort_order: 'desc',
      action_type: undefined,
      target_type: undefined,
      status: undefined
    });
  };

  // Calculate user statistics
  const successfulActions = auditLogs.filter(log => log.status === 'success').length;
  const recentActivity = auditLogs.filter(log => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return new Date(log.created_at) > yesterday;
  }).length;

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
            <span className="material-icons text-indigo-400">assignment</span>
            Your Activity Log
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Track your recent actions and activities
          </p>
        </div>
        <Button
          onClick={fetchUserAuditLogs}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2 shadow-sm"
        >
          <span className="material-icons text-sm">{loading ? 'sync' : 'refresh'}</span>
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-500/10 dark:to-blue-600/10 border border-blue-200 dark:border-blue-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-500/20 rounded-lg">
              <span className="material-icons text-blue-500 dark:text-blue-400">bar_chart</span>
            </div>
            <div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">Total Actions</div>
              <div className="text-xl font-bold text-blue-600 dark:text-blue-400">{auditLogs.length}</div>
            </div>
          </div>
        </Card>
        <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-500/10 dark:to-green-600/10 border border-green-200 dark:border-green-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-500/20 rounded-lg">
              <span className="material-icons text-green-600 dark:text-green-400">check_circle</span>
            </div>
            <div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">Successful</div>
              <div className="text-xl font-bold text-green-600 dark:text-green-400">{successfulActions}</div>
            </div>
          </div>
        </Card>
        <Card className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-500/10 dark:to-orange-600/10 border border-orange-200 dark:border-orange-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-500/20 rounded-lg">
              <span className="material-icons text-orange-600 dark:text-orange-400">flash_on</span>
            </div>
            <div>
              <div className="text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">Recent (24h)</div>
              <div className="text-xl font-bold text-orange-600 dark:text-orange-400">{recentActivity}</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
        <div className="flex items-start justify-between gap-4 mb-4 flex-col sm:flex-row sm:items-center">
          <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-2">
            <span className="material-icons text-indigo-500 dark:text-indigo-400">filter_list</span>
            Filter Your Activities
          </h3>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={handleClearFilters}
              disabled={loading}
              className="text-xs px-3 py-1.5 border border-neutral-300 dark:border-neutral-700 hover:border-neutral-400 dark:hover:border-neutral-600"
            >
              Clear Filters
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Action Type</label>
            <select
              value={filters.action_type || ''}
              onChange={(e) => handleFilterChange('action_type', e.target.value || undefined)}
              className="w-full px-3 py-2 bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg text-sm text-neutral-800 dark:text-neutral-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Actions</option>
              <option value="read">Read</option>
              <option value="write">Write</option>
              <option value="delete">Delete</option>
              <option value="get">Get</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Target Type</label>
            <select
              value={filters.target_type || ''}
              onChange={(e) => handleFilterChange('target_type', e.target.value || undefined)}
              className="w-full px-3 py-2 bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg text-sm text-neutral-800 dark:text-neutral-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Targets</option>
              <option value="user">User</option>
              <option value="role">Role</option>
              <option value="audit_log">Audit Log</option>
              <option value="invitation">Invitation</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">Status</label>
            <select
              value={filters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value || undefined)}
              className="w-full px-3 py-2 bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg text-sm text-neutral-800 dark:text-neutral-200 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="attempted">Attempted</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Activity Timeline */}
      <Card className="overflow-hidden bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/60 backdrop-blur-sm">
          <h3 className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-2">
            <span className="material-icons text-indigo-600 dark:text-indigo-400">timeline</span>
            Activity Timeline
          </h3>
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border-l-4 border-red-500 text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <p className="mt-2 text-neutral-400">Loading your activities...</p>
          </div>
        ) : auditLogs.length === 0 ? (
          <div className="p-8 text-center text-neutral-500 dark:text-neutral-400">
            <span className="material-icons text-6xl mb-4 text-neutral-300 dark:text-neutral-600">inbox</span>
            <p className="text-neutral-700 dark:text-neutral-300 font-medium">No activities found</p>
            <p className="text-sm mt-1 text-neutral-500 dark:text-neutral-400">Your actions will appear here once you start using the platform.</p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors group">
                  <div className="flex items-start gap-4">
                    {/* Status Indicator */}
                    <div className={`flex-shrink-0 w-3 h-3 rounded-full mt-2 ${
                      log.status === 'success' 
                        ? 'bg-green-500' 
                        : log.status === 'failed'
                        ? 'bg-red-500'
                        : 'bg-yellow-500'
                    }`}></div>
                    
                    {/* Activity Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-medium ${getActionTypeColor(log.action_type)}`}>
                          {formatActionType(log.action_type)}
                        </span>
                        <span className="text-neutral-500 dark:text-neutral-400">on</span>
                        <span className="text-neutral-700 dark:text-neutral-200 font-medium">
                          {formatTargetType(log.target_type)}
                        </span>
                        {log.target_id && (
                          <span className="text-xs text-neutral-600 dark:text-neutral-500 bg-neutral-200 dark:bg-neutral-800 px-2 py-1 rounded">
                            ID: {log.target_id}
                          </span>
                        )}
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize ${
                          log.status === 'success' 
                            ? 'bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400' 
                            : log.status === 'failed'
                            ? 'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                            : 'bg-yellow-100 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400'
                        }`}>
                          {log.status}
                        </span>
                      </div>
                      
                      {log.detail && (
                        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">{log.detail}</p>
                      )}
                      
                      <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-neutral-500 dark:text-neutral-500">
                        <span className="flex items-center gap-1">
                          <span className="material-icons text-xs">schedule</span>
                          {formatDate(log.created_at)}
                        </span>
                        {log.updated_at && (
                          <span className="flex items-center gap-1" title={`Updated: ${new Date(log.updated_at).toLocaleString()}`}>
                            <span className="material-icons text-xs">update</span>
                            Updated: {formatDate(log.updated_at)}
                          </span>
                        )}
                        {log.ip_address && (
                          <span className="font-mono flex items-center gap-1">
                            <span className="material-icons text-xs">public</span>
                            {log.ip_address}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <span className="material-icons text-xs">link</span>
                          Request ID: {log.request_id}
                          <CopyButton value={log.request_id || ''} label="request id" small className="ml-1" />
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-icons text-xs">bolt</span>
                          Action: {log.action_type}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-icons text-xs">category</span>
                          Target: {log.target_type}
                        </span>
                        {log.user_id && (
                          <span className="flex items-center gap-1">
                            <span className="material-icons text-xs">person</span>
                            User ID: {log.user_id}
                            <CopyButton value={String(log.user_id)} label="user id" small className="ml-1" />
                          </span>
                        )}
                        {log.target_id && (
                          <span className="flex items-center gap-1">
                            <span className="material-icons text-xs">flag</span>
                            Target ID: {log.target_id}
                            <CopyButton value={String(log.target_id)} label="target id" small className="ml-1" />
                          </span>
                        )}
                      </div>

                      {/* Expand / Raw JSON */}
                      <details className="mt-3 group/open">
                        <summary className="cursor-pointer select-none text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                          <span className="material-icons text-[14px] transition-transform group-open:rotate-90">chevron_right</span>
                          View raw fields
                        </summary>
                        <div className="mt-2 p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Raw Event JSON</span>
                            <CopyButton value={JSON.stringify(log, null, 2)} label="raw json" />
                          </div>
                          <pre className="text-[11px] leading-relaxed whitespace-pre-wrap max-h-72 overflow-auto scrollbar-thin scrollbar-thumb-neutral-300 dark:scrollbar-thumb-neutral-600 text-neutral-700 dark:text-neutral-300">{JSON.stringify(log, null, 2)}</pre>
                        </div>
                      </details>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="px-4 py-4 border-t border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-sm text-neutral-600 dark:text-neutral-400">
                <span>Showing {totalCount === 0 ? 0 : ((currentPage - 1) * (filters.page_size || 10)) + 1}-{Math.min(currentPage * (filters.page_size || 10), totalCount)} of {totalCount} activities</span>
                <select
                  value={filters.page_size || 10}
                  onChange={(e) => handleFilterChange('page_size', Number(e.target.value))}
                  className="bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded px-2 py-1 text-xs text-neutral-700 dark:text-neutral-200 focus:border-indigo-500 focus:outline-none"
                >
                  <option value={10}>10/page</option>
                  <option value={25}>25/page</option>
                  <option value={50}>50/page</option>
                </select>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  onClick={() => handleFilterChange('page', 1)}
                  disabled={currentPage <= 1}
                  variant="secondary"
                  className="text-xs px-2 py-1 min-w-[28px]"
                >
                  <span className="material-icons text-sm">first_page</span>
                </Button>
                <Button
                  onClick={() => handleFilterChange('page', currentPage - 1)}
                  disabled={currentPage <= 1}
                  variant="secondary"
                  className="text-xs px-2 py-1 min-w-[28px]"
                >
                  <span className="material-icons text-sm">chevron_left</span>
                </Button>
                {[...Array(Math.min(5, totalPages || 1))].map((_, i) => {
                  const effectiveTotal = totalPages || 1;
                  let pageNum;
                  if (effectiveTotal <= 5) {
                    pageNum = i + 1;
                  } else {
                    const start = Math.max(1, Math.min(effectiveTotal - 4, currentPage - 2));
                    pageNum = start + i;
                  }
                  if (pageNum > effectiveTotal || pageNum < 1) return null;
                  return (
                    <Button
                      key={pageNum}
                      onClick={() => handleFilterChange('page', pageNum)}
                      variant={pageNum === currentPage ? 'primary' : 'secondary'}
                      className={`text-xs px-2 py-1 min-w-[28px] ${pageNum === currentPage ? 'bg-indigo-600 text-indigo-100 font-medium' : ''}`}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
                <Button
                  onClick={() => handleFilterChange('page', currentPage + 1)}
                  disabled={currentPage >= totalPages || totalPages === 0}
                  variant="secondary"
                  className="text-xs px-2 py-1 min-w-[28px]"
                >
                  <span className="material-icons text-sm">chevron_right</span>
                </Button>
                <Button
                  onClick={() => handleFilterChange('page', totalPages)}
                  disabled={currentPage >= totalPages || totalPages === 0}
                  variant="secondary"
                  className="text-xs px-2 py-1 min-w-[28px]"
                >
                  <span className="material-icons text-sm">last_page</span>
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
    </DashboardLayout>
  );
};

export default UserAuditLogs;