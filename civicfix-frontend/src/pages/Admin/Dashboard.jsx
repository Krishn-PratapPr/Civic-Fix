/**
 * Admin Dashboard Page (src/pages/Admin/Dashboard.jsx)
 *
 * Provides campus administrators with real-time analytics visualizations using Recharts
 * (Bar Chart by Category, KPI Stat Cards for Pending/In Progress/Resolved),
 * and a filterable administrative control table for assigning staff members to reported issues.
 */

import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid
} from 'recharts';
import {
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Clock,
  UserCheck,
  RefreshCw,
  Layers,
  BarChart3,
  Search
} from 'lucide-react';
import { getStatusBadgeClass } from '../../utils/badges';

const STATUS_FILTER_OPTIONS = [
  'All',
  'Reported',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
  'Verified'
];

const AdminDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Table Filters (UI-only)
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Fetch all issues and staff members on mount
  const fetchData = async () => {
    try {
      setError('');
      const [issuesRes, staffRes] = await Promise.all([
        api.get('/issues'),
        api.get('/auth/staff')
      ]);

      if (issuesRes.data.success) {
        setIssues(issuesRes.data.issues || []);
      }

      if (staffRes.data.success) {
        setStaffMembers(staffRes.data.staff || []);
      }
    } catch (err) {
      console.error('Error loading admin dashboard data:', err);
      setError('Failed to load administrative dataset. Ensure you are logged in as Admin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle staff assignment (Triggers POST /api/issues/:id/assign)
  const handleAssignStaff = async (issueId, staffId) => {
    if (!staffId) return;

    setAssigningId(issueId);
    setError('');
    setSuccessMsg('');

    try {
      const response = await api.post(`/issues/${issueId}/assign`, {
        staff_id: parseInt(staffId, 10)
      });

      if (response.data.success) {
        setSuccessMsg(`Issue #${issueId} successfully assigned to staff member.`);
        await fetchData(); // Refresh data
      }
    } catch (err) {
      console.error('Staff assignment error:', err);
      setError(err.response?.data?.message || 'Failed to assign staff member.');
    } finally {
      setAssigningId(null);
    }
  };

  // --- ANALYTICS COMPUTATIONS ---
  const totalCount = issues.length;
  const pendingCount = issues.filter((i) => ['Reported', 'Under Review'].includes(i.status)).length;
  const inProgressCount = issues.filter((i) => ['Assigned', 'In Progress'].includes(i.status)).length;
  const resolvedCount = issues.filter((i) => ['Resolved', 'Verified'].includes(i.status)).length;

  // Category Distribution Bar Chart Data
  const categoryMap = {};
  issues.forEach((i) => {
    const catName = i.category_name || 'Uncategorized';
    categoryMap[catName] = (categoryMap[catName] || 0) + 1;
  });

  const categoryChartData = Object.keys(categoryMap).map((cat) => ({
    name: cat.length > 18 ? cat.substring(0, 18) + '...' : cat,
    count: categoryMap[cat]
  }));

  // Civic Blue & Slate Chart Palette
  const BAR_COLORS = ['#1D4ED8', '#2563EB', '#3B82F6', '#475569', '#64748B', '#94A3B8'];

  // Filtered Issues for Master Table
  const filteredIssues = issues.filter((issue) => {
    const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      issue.title?.toLowerCase().includes(q) ||
      issue.department_name?.toLowerCase().includes(q) ||
      issue.category_name?.toLowerCase().includes(q) ||
      issue.reporter_name?.toLowerCase().includes(q) ||
      String(issue.id).includes(q);
    return matchesStatus && matchesSearch;
  });

  const kpiCards = [
    {
      label: 'Total Reported',
      value: totalCount,
      icon: Layers,
      iconClass: 'bg-blue-50 text-[var(--brand-primary)] border-blue-200'
    },
    {
      label: 'Total Pending',
      value: pendingCount,
      icon: Clock,
      iconClass: 'bg-amber-50 text-amber-700 border-amber-200'
    },
    {
      label: 'In Progress',
      value: inProgressCount,
      icon: UserCheck,
      iconClass: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      label: 'Resolved / Verified',
      value: resolvedCount,
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
              Campus Administrative Console
            </h1>
            <span className="text-xs font-medium bg-red-50 text-red-800 border border-red-200 px-2.5 py-0.5 rounded-full">
              Administrator
            </span>
          </div>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Campus-wide issue analytics, staff dispatching, and resolution monitoring.
          </p>
        </div>

        <button onClick={fetchData} className="civic-btn-secondary shrink-0">
          <RefreshCw className="w-4 h-4 text-[var(--brand-primary)]" />
          <span>Refresh Data</span>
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

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const IconComponent = card.icon;
          return (
            <div key={card.label} className="civic-card p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">{card.label}</p>
                <p className="text-2xl font-bold text-[var(--text-primary)] mt-1 tabular-nums">
                  {card.value}
                </p>
              </div>
              <div
                className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 ${card.iconClass}`}
              >
                <IconComponent className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recharts Analytics Container */}
      <div className="civic-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[var(--brand-primary)]" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Issues by Category
            </h2>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Live distribution</span>
        </div>

        {categoryChartData.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)] py-10 text-center">
            No issue category data available yet.
          </p>
        ) : (
          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                margin={{ top: 10, right: 20, left: -16, bottom: 24 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis
                  stroke="#64748B"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                    color: '#0F172A',
                    boxShadow: '0 4px 6px -1px rgba(15, 23, 42, 0.08)'
                  }}
                  cursor={{ fill: '#F1F5F9' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={52}>
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Filterable Master Issue Table */}
      <div className="civic-card overflow-hidden">
        <div className="p-6 border-b border-[var(--border-subtle)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[var(--brand-primary)]" />
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Campus Issues & Staff Assignment
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Showing {filteredIssues.length} of {issues.length} records
              </p>
            </div>
          </div>

          {/* Search & Status Filter Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, ID, reporter..."
                className="civic-input pl-9 py-2 text-xs"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="civic-input sm:w-44 py-2 text-xs cursor-pointer"
            >
              {STATUS_FILTER_OPTIONS.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption === 'All' ? 'All Statuses' : statusOption}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-14 text-center text-sm text-[var(--text-secondary)]">
            Loading issue management dataset...
          </div>
        ) : filteredIssues.length === 0 ? (
          <div className="py-14 text-center text-sm text-[var(--text-secondary)]">
            No matching issues found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[var(--bg-app)] border-b border-[var(--border-subtle)] text-[var(--text-secondary)] uppercase tracking-wider text-[11px] font-semibold">
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Issue Title</th>
                  <th className="py-3.5 px-4">Department & Category</th>
                  <th className="py-3.5 px-4">Reporter</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Assigned Staff</th>
                  <th className="py-3.5 px-4 text-right">Assign Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredIssues.map((issue) => (
                  <tr key={issue.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4 font-mono font-semibold text-[var(--brand-primary)]">
                      #{issue.id}
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-medium text-[var(--text-primary)] line-clamp-1 max-w-[220px]">
                        {issue.title}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)] font-mono mt-0.5">
                        {parseFloat(issue.latitude).toFixed(3)},{' '}
                        {parseFloat(issue.longitude).toFixed(3)}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-[var(--text-primary)]">
                      <div className="font-medium">{issue.department_name}</div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        {issue.category_name}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-[var(--text-primary)]">
                      <div className="font-medium">{issue.reporter_name}</div>
                      <div className="text-[11px] text-[var(--text-secondary)] truncate max-w-[140px]">
                        {issue.reporter_email}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(issue.status)}`}
                      >
                        {issue.status}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      {issue.assigned_staff_name ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                          <UserCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>{issue.assigned_staff_name}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </td>

                    {/* Staff Assignment Select Box */}
                    <td className="py-4 px-4 text-right">
                      <select
                        value={issue.assigned_staff_id || ''}
                        disabled={assigningId === issue.id}
                        onChange={(e) => handleAssignStaff(issue.id, e.target.value)}
                        className="civic-input inline-block w-auto min-w-[175px] py-1.5 px-2.5 text-xs cursor-pointer"
                      >
                        <option value="">-- Assign Staff --</option>
                        {staffMembers.map((staff) => (
                          <option key={staff.id} value={staff.id}>
                            {staff.name} ({staff.role})
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
