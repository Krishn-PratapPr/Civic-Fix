/**
 * Staff Dashboard Page (src/pages/Staff/Dashboard.jsx)
 * 
 * Enables maintenance staff to review assigned campus issues, update issue status
 * via transactional backend API (PUT /api/issues/:id/status), and view status audit trails.
 */

import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Shield, Clock, MapPin, AlertCircle, CheckCircle2, RefreshCw, History, Tag, ChevronDown, UserCheck } from 'lucide-react';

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

  // Helper for status badge styling
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Reported':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Under Review':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      case 'Assigned':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'In Progress':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'Resolved':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Verified':
        return 'bg-teal-500/10 text-teal-400 border-teal-500/30';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 glass-panel p-6 rounded-2xl">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Staff Resolution Hub</h1>
            <span className="text-[10px] font-mono uppercase bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded">
              Maintenance Staff
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Review assigned campus tasks and advance issue statuses atomically.</p>
        </div>

        <button
          onClick={fetchIssues}
          className="inline-flex items-center space-x-2 text-xs font-semibold px-4 py-2.5 rounded-xl text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors"
        >
          <RefreshCw className="w-4 h-4 text-indigo-400" />
          <span>Refresh Workload</span>
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl text-xs flex items-center space-x-3">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-xl text-xs flex items-center space-x-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-4">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400 font-medium">Loading issue assignments...</p>
        </div>
      ) : issues.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Issues Found</h3>
          <p className="text-xs text-slate-400">There are currently no reported issues requiring staff resolution.</p>
        </div>
      ) : (
        /* Issues Feed Table / Card List */
        <div className="space-y-4">
          {issues.map((issue) => (
            <div key={issue.id} className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-slate-700 transition-colors">
              
              {/* Left Column: Image & Details */}
              <div className="flex items-start space-x-4 flex-1">
                {/* Image Thumbnail */}
                <div className="w-20 h-20 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shrink-0">
                  {issue.image_url ? (
                    <img src={issue.image_url} alt={issue.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-600 text-[10px]">No Image</div>
                  )}
                </div>

                {/* Content */}
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
                      #{issue.id}
                    </span>
                    <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded border ${getStatusBadge(issue.status)}`}>
                      {issue.status}
                    </span>
                    <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {issue.department_name} — {issue.category_name}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white">{issue.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{issue.description}</p>

                  <div className="flex items-center space-x-4 pt-1 text-[11px] text-slate-500">
                    <span>Reporter: <strong className="text-slate-300">{issue.reporter_name}</strong></span>
                    <span>Lat: {parseFloat(issue.latitude).toFixed(3)}, Lng: {parseFloat(issue.longitude).toFixed(3)}</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Actions (Status Update Dropdown & History Button) */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-800">
                
                {/* Status Update Selector */}
                <div className="relative">
                  <select
                    value={issue.status}
                    disabled={updatingId === issue.id}
                    onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 hover:border-indigo-500 text-xs text-white rounded-xl px-3.5 py-2.5 pr-8 appearance-none cursor-pointer outline-none transition-colors"
                  >
                    {ALLOWED_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        Status: {st}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-3 pointer-events-none" />
                </div>

                {/* Audit History Trigger */}
                <button
                  onClick={() => openHistoryModal(issue)}
                  className="flex items-center justify-center space-x-1.5 text-xs font-semibold px-3 py-2.5 rounded-xl text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors"
                >
                  <History className="w-4 h-4 text-indigo-400" />
                  <span>Audit Log</span>
                </button>

              </div>

            </div>
          ))}
        </div>
      )}

      {/* Audit Trail Modal */}
      {historyModalIssue && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-lg rounded-2xl p-6 space-y-4 relative border-slate-700">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <History className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Status Audit Trail — #{historyModalIssue.id}</h3>
              </div>
              <button
                onClick={() => setHistoryModalIssue(null)}
                className="text-xs text-slate-400 hover:text-white bg-slate-900 px-2 py-1 rounded"
              >
                Close ✕
              </button>
            </div>

            {loadingHistory ? (
              <p className="text-xs text-slate-400 text-center py-6">Loading audit logs...</p>
            ) : historyLogs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No status history records found.</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {historyLogs.map((log) => (
                  <div key={log.id} className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-200">
                        {log.old_status} ➔ <strong className="text-indigo-400">{log.new_status}</strong>
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(log.changed_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Updated by: <span className="text-slate-300 font-semibold">{log.changed_by_name}</span> ({log.changed_by_role})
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
