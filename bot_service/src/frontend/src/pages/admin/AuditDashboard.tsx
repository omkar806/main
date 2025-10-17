import React, { useState, useEffect, useMemo } from 'react';
import LiquidEther from '../../components/anim/LiquidEther';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { 
  getAuditLogs, 
  AuditLog, 
  AuditLogQueryParams, 
  formatActionType, 
  formatTargetType, 
  getStatusColor,
  getActionTypeColor 
} from '../../api/audit';
import { useAuthStore } from '../../store/authStore';
import { DashboardLayout } from '../../components/layout/DashboardLayout';

// Reusable copy button (mirrors UserAuditLogs)
const CopyButton: React.FC<{ value: string; label: string; small?: boolean; className?: string }> = ({ value, label, small=false, className }) => {
  const [copied, setCopied] = useState(false);
  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(value || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
  return (
    <button
      onClick={doCopy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      title={copied ? 'Copied!' : `Copy ${label}`}
      className={`inline-flex items-center gap-1 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${small ? 'p-1' : 'px-2 py-1 text-[11px]'} ${className || ''} ${copied ? 'bg-green-500/20 text-green-600 dark:text-green-400' : 'bg-neutral-200 dark:bg-neutral-700 hover:bg-neutral-300 dark:hover:bg-neutral-600 text-neutral-600 dark:text-neutral-300'}`}
    >
      <span className="material-icons text-[14px]">{copied ? 'check' : 'content_copy'}</span>
      {!small && <span className="font-medium tracking-tight">{copied ? 'Copied' : 'Copy'}</span>}
      <span className="sr-only">{copied ? 'Copied' : 'Copy'} {label}</span>
    </button>
  );
};

const AuditDashboard: React.FC = () => {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const { user } = useAuthStore();
  // Layout controls
  const [compact, setCompact] = useState(false); // tighter vertical spacing
  const [wide, setWide] = useState(false); // use near-full width

  // Filter states
  const [filters, setFilters] = useState<AuditLogQueryParams>({
    page: 0, // Backend uses 0-based pagination
    page_size: 20,
    sort_by: 'created_at',
    sort_order: 'desc'
  });

  // Statistics
  const [statistics, setStatistics] = useState({
    totalActions: 0,
    successfulActions: 0,
    failedActions: 0,
    mostCommonAction: '',
    recentActivity: 0
  });

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAuditLogs(filters);
      setAuditLogs(response.audit_logs);
      setTotalCount(response.total_count);
      setCurrentPage(response.page + 1); // Convert to 1-based for UI
      
      // Calculate statistics
      calculateStatistics(response.audit_logs);
    } catch (err) {
      setError('Failed to fetch audit logs');
      console.error('Error fetching audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStatistics = (logs: AuditLog[]) => {
    const totalActions = logs.length;
    const successfulActions = logs.filter(log => log.status === 'success').length;
    const failedActions = logs.filter(log => log.status === 'failed').length;
    
    // Find most common action
    const actionCounts: { [key: string]: number } = {};
    logs.forEach(log => {
      actionCounts[log.action_type] = (actionCounts[log.action_type] || 0) + 1;
    });
    const mostCommonAction = Object.keys(actionCounts).reduce((a, b) => 
      actionCounts[a] > actionCounts[b] ? a : b, ''
    );

    // Recent activity (last 24 hours)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const recentActivity = logs.filter(log => 
      new Date(log.created_at) > yesterday
    ).length;

    setStatistics({
      totalActions,
      successfulActions,
      failedActions,
      mostCommonAction: formatActionType(mostCommonAction),
      recentActivity
    });
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [filters]);

  const handleFilterChange = (key: keyof AuditLogQueryParams, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: key === 'page' ? value - 1 : value, // Convert to 0-based for backend
      page: key !== 'page' ? 0 : value - 1 // Reset to page 0 when changing other filters
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      page: 0, // Backend uses 0-based pagination
      page_size: 20,
      sort_by: 'created_at',
      sort_order: 'desc'
    });
  };

  // Format timestamp with explicit UTC indicator and provide a title tooltip with both local + ISO
  const formatDate = (dateString: string) => {
    try {
      const d = new Date(dateString);
      // Use UTC components for consistent display and append 'UTC'
      const utc = d.toISOString().replace('T', ' ').replace('Z', ' UTC');
      return utc;
    } catch {
      return dateString;
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  // Helper to parse combined method + path (example: "POST /v1/api/token")
  const parseName = (name?: string) => {
    if (!name) return { method: undefined, path: undefined };
    const firstSpace = name.indexOf(' ');
    if (firstSpace === -1) return { method: undefined, path: name };
    return { method: name.slice(0, firstSpace), path: name.slice(firstSpace + 1) };
  };

  /* =============================
     Inline Lightweight Chart Components (no external deps)
     ============================= */

  const ActionTypeBars: React.FC<{ logs: AuditLog[]; compact: boolean }> = ({ logs, compact }) => {
    const data = useMemo(() => {
      const counts: Record<string, number> = {};
      logs.forEach(l => { counts[l.action_type] = (counts[l.action_type] || 0) + 1; });
      return Object.entries(counts)
        .map(([k, v]) => ({ action: k, count: v }))
        .sort((a, b) => b.count - a.count);
    }, [logs]);
    const max = data[0]?.count || 0;
    if (!data.length) return <div className="text-xs text-neutral-500">No actions</div>;
    return (
      <div className="space-y-2">
        {data.map(d => (
          <div key={d.action} className="flex items-center gap-3">
            <div className="w-20 flex-shrink-0 text-[11px] font-medium uppercase tracking-wide text-neutral-600 dark:text-neutral-400">
              {formatActionType(d.action)}
            </div>
            <div className="flex-1 h-3 bg-neutral-200 dark:bg-neutral-800 rounded overflow-hidden relative">
              <div
                className={`h-full ${getActionTypeColor(d.action)}`}
                style={{ width: `${max ? (d.count / max) * 100 : 0}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-end pr-1 text-[10px] font-semibold text-neutral-700 dark:text-neutral-300 mix-blend-difference">
                {d.count}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const StatusDonut: React.FC<{ logs: AuditLog[] }> = ({ logs }) => {
    const { success, failed, attempted, total } = useMemo(() => {
      const success = logs.filter(l => l.status === 'success').length;
      const failed = logs.filter(l => l.status === 'failed').length;
      const attempted = logs.filter(l => l.status === 'attempted').length;
      return { success, failed, attempted, total: logs.length };
    }, [logs]);
    const segments = [
      { label: 'Success', value: success, color: '#16a34a' },
      { label: 'Failed', value: failed, color: '#dc2626' },
      { label: 'Attempted', value: attempted, color: '#d97706' }
    ].filter(s => s.value > 0);
    const pct = (v: number) => (total ? ((v / total) * 100).toFixed(1) : '0.0');
    let gradient = 'conic-gradient(';
    let acc = 0;
    segments.forEach((s, i) => {
      const next = acc + (s.value / (total || 1)) * 100;
      gradient += `${s.color} ${acc.toFixed(2)}% ${next.toFixed(2)}%${i === segments.length - 1 ? '' : ', '}`;
      acc = next;
    });
    gradient += ')';
    return (
      <div className="flex items-center gap-4 md:gap-6">
        <div
          className="relative w-32 h-32 flex-shrink-0"
          aria-label="Status distribution"
        >
          <div className="w-full h-full rounded-full" style={{ background: segments.length ? gradient : '#e5e7eb' }} />
          <div className="absolute inset-3 rounded-full bg-white dark:bg-neutral-900 flex flex-col items-center justify-center text-[10px] font-semibold text-neutral-700 dark:text-neutral-300">
            <span className="text-[11px] uppercase tracking-wide">Total</span>
            <span className="text-lg font-bold">{total}</span>
          </div>
        </div>
        <div className="flex-1 space-y-2">
          {segments.length === 0 && <div className="text-xs text-neutral-500">No status data</div>}
          {segments.map(s => (
            <div key={s.label} className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 rounded-sm" style={{ background: s.color }} />
              <span className="font-medium text-neutral-700 dark:text-neutral-200 w-20">{s.label}</span>
              <div className="flex-1 h-2 bg-neutral-200 dark:bg-neutral-800 rounded overflow-hidden">
                <div className="h-full" style={{ width: `${total ? (s.value / total) * 100 : 0}%`, background: s.color }} />
              </div>
              <span className="tabular-nums font-semibold text-neutral-700 dark:text-neutral-300 w-12 text-right">{pct(s.value)}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const TimelineSpark: React.FC<{ logs: AuditLog[]; hours: number }> = ({ logs, hours }) => {
    const buckets = useMemo(() => {
      const now = Date.now();
      const arr: { ts: number; count: number }[] = [];
      for (let i = hours - 1; i >= 0; i--) {
        const ts = now - i * 3600_000;
        arr.push({ ts, count: 0 });
      }
      logs.forEach(l => {
        const t = new Date(l.created_at).getTime();
        const diffHours = Math.floor((now - t) / 3600_000);
        if (diffHours >= 0 && diffHours < hours) {
          const index = hours - 1 - diffHours;
          arr[index].count += 1;
        }
      });
      return arr;
    }, [logs, hours]);
    const max = buckets.reduce((m, b) => Math.max(m, b.count), 0) || 1;
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-end gap-1 h-24">
          {buckets.map((b, i) => (
            <div
              key={i}
              className="flex-1 relative group"
              title={`${b.count} events`}
            >
              <div className="w-full bg-indigo-500/20 dark:bg-indigo-400/10 rounded-t transition-all" style={{ height: `${(b.count / max) * 100}%` }} />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 text-[9px] font-semibold text-indigo-700 dark:text-indigo-300 transition-opacity">
                {b.count}
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">
          <span>Past {hours}h</span>
          <span>Now</span>
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="relative">
        {/* Background Animation Layer */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <LiquidEther
            blobCount={6}
            intensity={1.15}
            autoSpeed={0.45}
            autoIntensity={1.6}
            colors={['#6366f1','#8b5cf6','#ec4899','#f472b6','#3b82f6']}
            blur={38}
            className="opacity-70 dark:opacity-60"
            style={{ filter: 'blur(36px) saturate(180%)', mixBlendMode: 'plus-lighter' }}
          />
          {/* Subtle gradient veil to ensure text readability */}
          <div className="absolute inset-0 bg-white/55 dark:bg-neutral-950/40 backdrop-blur-[2px]" />
        </div>
        <div className={`${wide ? 'max-w-[95vw] px-4' : 'max-w-7xl'} mx-auto space-y-6 transition-all`}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
              <span className="material-icons text-indigo-500 dark:text-indigo-400">analytics</span>
              Audit Dashboard
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1">
              Monitor system activities and user actions
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Button
              onClick={fetchAuditLogs}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2"
            >
              <span className="material-icons text-sm">{loading ? 'sync' : 'refresh'}</span>
              {loading ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Button
              onClick={() => setCompact(c => !c)}
              variant={compact ? 'primary' : 'secondary'}
              className={`flex items-center gap-2 text-sm ${compact ? 'bg-neutral-800 hover:bg-neutral-700' : ''}`}
            >
              <span className="material-icons text-sm">{compact ? 'density_small' : 'density_medium'}</span>
              {compact ? 'Expanded View' : 'Compact View'}
            </Button>
            <Button
              onClick={() => setWide(w => !w)}
              variant={wide ? 'primary' : 'secondary'}
              className={`flex items-center gap-2 text-sm ${wide ? 'bg-neutral-800 hover:bg-neutral-700' : ''}`}
            >
              <span className="material-icons text-sm">{wide ? 'fullscreen_exit' : 'fullscreen'}</span>
              {wide ? 'Normal Width' : 'Wide Layout'}
            </Button>
          </div>
        </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100/60 dark:from-blue-500/10 dark:to-blue-600/10 border-blue-200 dark:border-blue-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <span className="material-icons text-blue-400">trending_up</span>
            </div>
            <div>
              <div className="text-xs text-neutral-600 dark:text-neutral-300 uppercase tracking-wide font-medium">Total Actions</div>
              <div className="text-xl font-bold text-blue-600 dark:text-blue-300">{statistics.totalActions}</div>
            </div>
          </div>
        </Card>

  <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100/60 dark:from-green-500/10 dark:to-green-600/10 border-green-200 dark:border-green-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <span className="material-icons text-green-400">check_circle</span>
            </div>
            <div>
              <div className="text-xs text-neutral-600 dark:text-neutral-300 uppercase tracking-wide font-medium">Successful</div>
              <div className="text-xl font-bold text-green-600 dark:text-green-300">{statistics.successfulActions}</div>
            </div>
          </div>
        </Card>

  <Card className="p-4 bg-gradient-to-br from-red-50 to-red-100/60 dark:from-red-500/10 dark:to-red-600/10 border-red-200 dark:border-red-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/20 rounded-lg">
              <span className="material-icons text-red-400">error</span>
            </div>
            <div>
              <div className="text-xs text-neutral-600 dark:text-neutral-300 uppercase tracking-wide font-medium">Failed</div>
              <div className="text-xl font-bold text-red-600 dark:text-red-300">{statistics.failedActions}</div>
            </div>
          </div>
        </Card>

        {/* Common Action Card (fixed icon & consistent brand styling) */}
        <Card className="p-4 bg-gradient-to-br from-brand-50 to-brand-100/60 dark:from-brand-500/10 dark:to-brand-600/10 border-brand-200 dark:border-brand-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-500/15 rounded-lg">
              <span className="material-icons text-brand-500 dark:text-brand-400">my_location</span>
            </div>
            <div className="flex flex-col">
              <div className="text-xs text-neutral-600 dark:text-neutral-300 uppercase tracking-wide font-medium">Common Action</div>
              <div className="mt-1">
                {statistics.mostCommonAction ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-600 dark:text-brand-300 text-xs font-semibold tracking-wide">
                    {statistics.mostCommonAction.toUpperCase()}
                  </span>
                ) : (
                  <span className="text-xs text-neutral-500 dark:text-neutral-500">N/A</span>
                )}
              </div>
            </div>
          </div>
        </Card>

  <Card className="p-4 bg-gradient-to-br from-orange-50 to-orange-100/60 dark:from-orange-500/10 dark:to-orange-600/10 border-orange-200 dark:border-orange-500/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <span className="material-icons text-orange-400">flash_on</span>
            </div>
            <div>
              <div className="text-xs text-neutral-600 dark:text-neutral-300 uppercase tracking-wide font-medium">Recent (24h)</div>
              <div className="text-xl font-bold text-orange-600 dark:text-orange-300">{statistics.recentActivity}</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-4 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
              <span className="material-icons text-indigo-500 dark:text-indigo-400 text-base">bar_chart</span>
              Action Type Distribution
            </h3>
            <span className="text-[10px] uppercase tracking-wide text-neutral-500 dark:text-neutral-400 font-medium">{auditLogs.length} events</span>
          </div>
          {auditLogs.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-neutral-500 dark:text-neutral-400 min-h-[140px]">No data</div>
          ) : (
            <ActionTypeBars logs={auditLogs} compact={compact} />
          )}
        </Card>
        <Card className="p-4 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
              <span className="material-icons text-green-500 dark:text-green-400 text-base">donut_large</span>
              Status Breakdown
            </h3>
            <span className="text-[10px] uppercase tracking-wide text-neutral-500 dark:text-neutral-400 font-medium">% share</span>
          </div>
          <StatusDonut logs={auditLogs} />
        </Card>
        <Card className="p-4 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 flex items-center gap-2">
              <span className="material-icons text-orange-500 dark:text-orange-400 text-base">timeline</span>
              Activity (Last 12h)
            </h3>
            <button
              onClick={fetchAuditLogs}
              className="text-[10px] uppercase tracking-wide font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >Refresh</button>
          </div>
          <TimelineSpark logs={auditLogs} hours={12} />
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <h3 className="text-lg font-semibold text-neutral-800 dark:text-white mb-4 flex items-center gap-2">
          <span className="material-icons text-indigo-600 dark:text-indigo-400">filter_list</span>
          Filters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">Action Type</label>
            <select
              value={filters.action_type || ''}
              onChange={(e) => handleFilterChange('action_type', e.target.value || undefined)}
              className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg text-sm text-neutral-900 dark:text-neutral-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Actions</option>
              <option value="read">Read</option>
              <option value="write">Write</option>
              <option value="delete">Delete</option>
              <option value="get">Get</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">Target Type</label>
            <select
              value={filters.target_type || ''}
              onChange={(e) => handleFilterChange('target_type', e.target.value || undefined)}
              className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg text-sm text-neutral-900 dark:text-neutral-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Targets</option>
              <option value="user">User</option>
              <option value="role">Role</option>
              <option value="audit_log">Audit Log</option>
              <option value="invitation">Invitation</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">Status</label>
            <select
              value={filters.status || ''}
              onChange={(e) => handleFilterChange('status', e.target.value || undefined)}
              className="w-full px-3 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-lg text-sm text-neutral-900 dark:text-neutral-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="attempted">Attempted</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1">User ID</label>
            <Input
              type="number"
              value={filters.user_id || ''}
              onChange={(e) => handleFilterChange('user_id', e.target.value ? parseInt(e.target.value) : undefined)}
              placeholder="Filter by user ID"
              className="text-sm bg-white dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100"
            />
          </div>
        </div>

        <div className="flex justify-between items-center mt-4">
          <Button
            onClick={handleClearFilters}
            variant="secondary"
            className="text-sm flex items-center gap-2"
          >
            <span className="material-icons text-sm">clear</span>
            Clear Filters
          </Button>
          <div className="text-xs text-neutral-700 dark:text-neutral-300 font-medium">
            Showing {auditLogs.length} of {totalCount} results
          </div>
        </div>
      </Card>      {/* Audit Logs Table */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800">
          <h3 className="text-lg font-semibold text-neutral-800 dark:text-white flex items-center gap-2">
            <span className="material-icons text-indigo-600 dark:text-indigo-400">assignment</span>
            Audit Logs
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
            <p className="mt-2 text-neutral-600 dark:text-neutral-400">Loading audit logs...</p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {auditLogs.map((log) => {
                const { method, path } = parseName((log as any).name); // backend field 'name'
                return (
                <div key={log.id} className={`${compact ? 'p-2' : 'p-4'} hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors group`}>                  
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-3 h-3 rounded-full mt-2 ${
                      log.status === 'success' ? 'bg-green-500' : log.status === 'failed' ? 'bg-red-500' : 'bg-yellow-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className={`flex items-center flex-wrap ${compact ? 'gap-1' : 'gap-2'}`}>
                        <span className={`font-medium ${getActionTypeColor(log.action_type)}`}>{formatActionType(log.action_type)}</span>
                        <span className="text-neutral-500 dark:text-neutral-400">on</span>
                        <span className="text-neutral-700 dark:text-neutral-200 font-medium">{formatTargetType(log.target_type)}</span>
                        {log.target_id && (
                          <span className={`text-xs text-neutral-600 dark:text-neutral-500 bg-neutral-200 dark:bg-neutral-800 ${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'} rounded`}>                            
                            Target ID: {log.target_id}
                            <CopyButton value={String(log.target_id)} label="target id" small className="ml-1" />
                          </span>
                        )}
                        {log.user_id && (
                          <span className={`text-xs text-neutral-600 dark:text-neutral-500 bg-neutral-200 dark:bg-neutral-800 ${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'} rounded`}>                            
                            User ID: {log.user_id}
                            <CopyButton value={String(log.user_id)} label="user id" small className="ml-1" />
                          </span>
                        )}
                        <span className={`inline-flex items-center ${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'} rounded-full text-xs font-medium capitalize ${
                          log.status === 'success'
                            ? 'bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400'
                            : log.status === 'failed'
                            ? 'bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400'
                            : 'bg-yellow-100 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400'
                        }`}>
                          {log.status}
                        </span>
                        {method && (
                          <span className={`text-[10px] uppercase tracking-wide font-semibold ${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'} rounded bg-indigo-600/15 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20`}>
                            {method}
                          </span>
                        )}
                        {path && (
                          <span className={`flex items-center gap-1 text-[11px] font-mono text-neutral-600 dark:text-neutral-400 bg-neutral-200 dark:bg-neutral-800 ${compact ? 'px-1.5 py-0.5' : 'px-2 py-1'} rounded max-w-full`}>
                            <span className="truncate" title={path}>{path}</span>
                            <CopyButton value={path} label="path" small />
                          </span>
                        )}
                      </div>
                      <div className={`mt-1 ${compact ? 'text-[12px]' : 'text-sm'} text-neutral-600 dark:text-neutral-400 break-words`}>
                        {log.detail || (method || path ? '—' : null)}
                      </div>
                      <div className={`flex flex-wrap items-center ${compact ? 'gap-3 mt-1' : 'gap-4 mt-2'} text-xs text-neutral-500 dark:text-neutral-500`}>
                        <span className="flex items-center gap-1" title={`Created: ${new Date(log.created_at).toLocaleString()}`}><span className="material-icons text-xs">schedule</span>{formatDate(log.created_at)}</span>
                        {log.updated_at && (
                          <span className="flex items-center gap-1" title={`Updated: ${new Date(log.updated_at).toLocaleString()}`}><span className="material-icons text-xs">update</span>{formatDate(log.updated_at)}</span>
                        )}
                        {log.ip_address && (
                          <span className="font-mono flex items-center gap-1"><span className="material-icons text-xs">public</span>{log.ip_address}</span>
                        )}
                        <span className="flex items-center gap-1">
                          <span className="material-icons text-xs">link</span>
                          Request ID: {log.request_id}
                          <CopyButton value={log.request_id || ''} label="request id" small className="ml-1" />
                        </span>
                      </div>
                      <details className={`${compact ? 'mt-2' : 'mt-3'} group/open`}>
                        <summary className="cursor-pointer select-none text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                          <span className="material-icons text-[14px] transition-transform group-open:rotate-90">chevron_right</span>
                          View raw fields
                        </summary>
                        <div className="mt-2 p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300">Raw Event JSON</span>
                            <CopyButton value={JSON.stringify(log, null, 2)} label="raw json" />
                          </div>
                          <pre className={`text-[11px] leading-relaxed whitespace-pre-wrap ${compact ? 'max-h-40' : 'max-h-56'} overflow-auto scrollbar-thin scrollbar-thumb-neutral-300 dark:scrollbar-thumb-neutral-600 text-neutral-700 dark:text-neutral-300`}>{JSON.stringify(log, null, 2)}</pre>
                        </div>
                      </details>
                    </div>
                  </div>
                </div>
              )})}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-4 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-sm text-neutral-200">
                  <span>Showing {((currentPage - 1) * pageSize) + 1}-{Math.min(currentPage * pageSize, totalCount)} of {totalCount} entries</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      const newPageSize = Number(e.target.value);
                      setPageSize(newPageSize);
                      handleFilterChange('page_size', newPageSize);
                      handleFilterChange('page', 1);
                    }}
                    className="bg-neutral-800 border border-neutral-700 rounded px-2 py-1 text-xs text-neutral-100 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value={10}>10/page</option>
                    <option value={20}>20/page</option>
                    <option value={50}>50/page</option>
                    <option value={100}>100/page</option>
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
                  
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else {
                      const start = Math.max(1, Math.min(totalPages - 4, currentPage - 2));
                      pageNum = start + i;
                    }
                    
                    if (pageNum > totalPages || pageNum < 1) return null;
                    
                    return (
                      <Button
                        key={pageNum}
                        onClick={() => handleFilterChange('page', pageNum)}
                        variant={pageNum === currentPage ? 'primary' : 'secondary'}
                        className={`text-xs px-2 py-1 min-w-[28px] transition-colors ${
                          pageNum === currentPage
                            ? 'bg-indigo-600 text-indigo-100 font-medium'
                            : ''
                        }`}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                  
                  <Button
                    onClick={() => handleFilterChange('page', currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    variant="secondary"
                    className="text-xs px-2 py-1 min-w-[28px]"
                  >
                    <span className="material-icons text-sm">chevron_right</span>
                  </Button>
                  <Button
                    onClick={() => handleFilterChange('page', totalPages)}
                    disabled={currentPage >= totalPages}
                    variant="secondary"
                    className="text-xs px-2 py-1 min-w-[28px]"
                  >
                    <span className="material-icons text-sm">last_page</span>
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
    </div>
    </DashboardLayout>
  );
};

export default AuditDashboard;