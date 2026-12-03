/**
 * Staff Dashboard Page (src/pages/Staff/Dashboard.jsx)
 *
 * Enables maintenance staff to review assigned campus issues, update issue status
 * via transactional backend API (PUT /api/issues/:id/status), and view status audit trails.
 */

import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  MapPin,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  History,
  Tag,
  ChevronDown,
  User,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { getStatusBadgeClass, getPriorityBadgeClass } from '../../utils/badges';

const ALLOWED_STATUSES = ['Reported', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Verified'];

const StaffDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Audit History Modal State
  const [historyModalIssue, setHistoryModalIssue] = useState(null);
  const [historyLogs, setHistoryLogs] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Fetch campus issues on mount
  const fetchIssues = async () => {
    try {
      const response = await api.get('/issues');
      if (response.data.success) {
        setIssues(response.data.issues || []);
      }
    } catch (err) {
      console.error('Error fetching staff issues:', err);
      setError('Failed to fetch assigned issue workload.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  // Handle status update change (Triggers PUT /api/issues/:id/status)
  const handleStatusChange = async (issueId, newStatus) => {
    setUpdatingId(issueId);
    setError('');
    setSuccessMsg('');

    try {
      const response = await api.put(`/issues/${issueId}/status`, {
        new_status: newStatus
      });

      if (response.data.success) {
        setSuccessMsg(`Issue #${issueId} status updated to '${newStatus}'.`);
        // Refresh local issues feed
        await fetchIssues();
      }
    } catch (err) {
      console.error('Update status error:', err);
      setError(err.response?.data?.message || 'Failed to update issue status.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Fetch audit history for modal
  const openHistoryModal = async (issue) => {
    setHistoryModalIssue(issue);
    setLoadingHistory(true);
    try {
      const response = await api.get(`/issues/${issue.id}/history`);
      if (response.data.success) {
        setHistoryLogs(response.data.history || []);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
              Staff Resolution Hub
            </h1>
            <span className="text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
              Maintenance Staff
            </span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Review assigned campus tasks and advance issue statuses with full audit tracking.
          </p>
        </div>

        <button onClick={fetchIssues} className="civic-btn-secondary shrink-0">
          <RefreshCw className="w-4 h-4 text-[var(--brand-primary)]" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg text-sm flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Loading / Empty / Task List */}
      {loading ? (
        <div className="civic-card py-16 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-2 border-[var(--brand-primary)] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[var(--text-secondary)] font-medium">
            Loading issue assignments...
          </p>
        </div>
      ) : issues.length === 0 ? (
        <div className="civic-card p-12 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">No Issues Assigned</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            There are currently no reported issues requiring staff resolution.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className="civic-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:border-slate-300 transition-colors"
            >
              {/* Left: Thumbnail & Task Details */}
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="w-20 h-20 rounded-lg bg-slate-100 border border-[var(--border-subtle)] overflow-hidden shrink-0">
                  {issue.image_url ? (
                    <img
                      src={issue.image_url}
                      alt={issue.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                      <ImageIcon className="w-5 h-5 mb-0.5" />
                      <span className="text-[10px] font-medium">No photo</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-[var(--brand-primary)] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                      #{issue.id}
                    </span>
                    <span
                      className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(issue.status)}`}
                    >
                      {issue.status}
                    </span>
                    {issue.priority && (
                      <span
                        className={`inline-flex items-center text-[11px] font-semibold capitalize px-2.5 py-0.5 rounded-full border ${getPriorityBadgeClass(issue.priority)}`}
                      >
                        {issue.priority} priority
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] bg-[var(--bg-app)] px-2.5 py-0.5 rounded-full border border-[var(--border-subtle)]">
                      <Tag className="w-3 h-3 text-slate-400" />
                      <span>
                        {issue.department_name} — {issue.category_name}
                      </span>
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-[var(--text-primary)] truncate">
                    {issue.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] line-clamp-2">
                    {issue.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-xs text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        Reporter:{' '}
                        <strong className="font-medium text-[var(--text-primary)]">
                          {issue.reporter_name}
                        </strong>
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                      <MapPin className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                      <span>
                        {parseFloat(issue.latitude).toFixed(4)},{' '}
                        {parseFloat(issue.longitude).toFixed(4)}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Inline Action Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-[var(--border-subtle)]">
                <div className="relative min-w-[190px]">
                  <select
                    value={issue.status}
                    disabled={updatingId === issue.id}
                    onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                    className="civic-input py-2 pr-9 text-xs font-medium appearance-none cursor-pointer"
                  >
                    {ALLOWED_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        Status: {st}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
                </div>

                <button
                  type="button"
                  onClick={() => openHistoryModal(issue)}
                  className="civic-btn-secondary py-2 px-3.5 text-xs"
                >
                  <History className="w-4 h-4 text-[var(--brand-primary)]" />
                  <span>Audit Log</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Audit Trail Modal */}
      {historyModalIssue && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="civic-card w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3.5">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[var(--brand-primary)]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Status Audit Trail — #{historyModalIssue.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setHistoryModalIssue(null)}
                className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-slate-100 transition-colors"
                aria-label="Close audit trail modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loadingHistory ? (
              <p className="text-xs text-[var(--text-secondary)] text-center py-8">
                Loading audit logs...
              </p>
            ) : historyLogs.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] text-center py-8">
                No status history records found.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {historyLogs.map((log) => (
                  <div
                    key={log.id}
                    className="bg-[var(--bg-app)] p-3.5 rounded-lg border border-[var(--border-subtle)] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[var(--text-primary)]">
                        {log.old_status} →{' '}
                        <strong className="font-semibold text-[var(--brand-primary)]">
                          {log.new_status}
                        </strong>
                      </span>
                      <span className="text-[11px] text-[var(--text-secondary)] font-mono">
                        {new Date(log.changed_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Updated by:{' '}
                      <span className="text-[var(--text-primary)] font-medium">
                        {log.changed_by_name}
                      </span>{' '}
                      ({log.changed_by_role})
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffDashboard;
