/**
 * Admin Dashboard Page (src/pages/Admin/Dashboard.jsx)
 * 
 * Provides campus administrators with real-time analytics visualizations using Recharts
 * (Bar Chart by Category, KPI Stat Cards for Pending/In Progress/Resolved),
 * and an administrative control table for assigning staff members to reported issues.
 */

import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid 
} from 'recharts';
import { 
  ShieldCheck, AlertCircle, CheckCircle2, Clock, UserCheck, RefreshCw, Layers, PieChart as PieIcon, BarChart3 
} from 'lucide-react';

const AdminDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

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
  // KPI Metrics
  const totalCount = issues.length;
  const pendingCount = issues.filter(i => ['Reported', 'Under Review'].includes(i.status)).length;
  const inProgressCount = issues.filter(i => ['Assigned', 'In Progress'].includes(i.status)).length;
  const resolvedCount = issues.filter(i => ['Resolved', 'Verified'].includes(i.status)).length;

  // Category Distribution Bar Chart Data
  const categoryMap = {};
  issues.forEach(i => {
    const catName = i.category_name || 'Uncategorized';
    categoryMap[catName] = (categoryMap[catName] || 0) + 1;
  });

  const categoryChartData = Object.keys(categoryMap).map(cat => ({
    name: cat.length > 18 ? cat.substring(0, 18) + '...' : cat,
    count: categoryMap[cat]
  }));

  // Recharts color palette
  const BAR_COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  // Status Badge Colors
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
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Campus Administrative Console</h1>
            <span className="text-[10px] font-mono uppercase bg-rose-500/10 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded">
              Super Admin
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Campus-wide issue analytics, staff dispatching, and resolution monitoring.</p>
        </div>

        <button
          onClick={fetchData}
          className="inline-flex items-center space-x-2 text-xs font-semibold px-4 py-2.5 rounded-xl text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors"
        >
          <RefreshCw className="w-4 h-4 text-indigo-400" />
          <span>Refresh Data</span>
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

      {/* STEP 1: KPI METRICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Issues Card */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Reported</p>
            <p className="text-2xl font-extrabold text-white mt-1">{totalCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        {/* Pending Card */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Total Pending</p>
            <p className="text-2xl font-extrabold text-white mt-1">{pendingCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* In Progress Card */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-purple-400 uppercase tracking-wider">In Progress</p>
            <p className="text-2xl font-extrabold text-white mt-1">{inProgressCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        {/* Resolved Card */}
        <div className="glass-card p-5 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Resolved / Verified</p>
            <p className="text-2xl font-extrabold text-white mt-1">{resolvedCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* STEP 1: RECHARTS VISUALIZATION CHART */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center space-x-2">
          <BarChart3 className="w-5 h-5 text-indigo-400" />
          <h2 className="text-base font-bold text-white">Total Issues by Category (Analytics)</h2>
        </div>

        {categoryChartData.length === 0 ? (
          <p className="text-xs text-slate-400 py-8 text-center">No issue category data available yet.</p>
        ) : (
          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 20, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px', color: '#fff' }}
                  cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* STEP 1: ADMIN DATA TABLE FOR STAFF ASSIGNMENT */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Campus Issues & Staff Assignment</h2>
          </div>
          <span className="text-xs text-slate-400">{issues.length} Records Found</span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading issue management dataset...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">ID</th>
                  <th className="py-3 px-3">Issue Title</th>
                  <th className="py-3 px-3">Department & Category</th>
                  <th className="py-3 px-3">Reporter</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Assigned Staff</th>
                  <th className="py-3 px-3 text-right">Assign Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {issues.map((issue) => (
                  <tr key={issue.id} className="hover:bg-slate-900/60 transition-colors">
                    
                    <td className="py-3.5 px-3 font-mono font-bold text-indigo-400">
                      #{issue.id}
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-semibold text-slate-200 line-clamp-1 max-w-[200px]">{issue.title}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {parseFloat(issue.latitude).toFixed(3)}, {parseFloat(issue.longitude).toFixed(3)}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-slate-300">
                      <div>{issue.department_name}</div>
                      <div className="text-[10px] text-slate-500">{issue.category_name}</div>
                    </td>

                    <td className="py-3.5 px-3 text-slate-300">
                      <div>{issue.reporter_name}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[120px]">{issue.reporter_email}</div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className={`text-[10px] uppercase font-semibold px-2.5 py-1 rounded-md border ${getStatusBadge(issue.status)}`}>
                        {issue.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      {issue.assigned_staff_name ? (
                        <span className="text-emerald-400 font-semibold flex items-center space-x-1">
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>{issue.assigned_staff_name}</span>
                        </span>
                      ) : (
                        <span className="text-slate-500 italic">Unassigned</span>
                      )}
                    </td>

                    {/* Staff Assignment Select Box */}
                    <td className="py-3.5 px-3 text-right">
                      <select
                        value={issue.assigned_staff_id || ''}
                        disabled={assigningId === issue.id}
                        onChange={(e) => handleAssignStaff(issue.id, e.target.value)}
                        className="bg-slate-900 border border-slate-700 hover:border-indigo-500 text-[11px] text-slate-200 rounded-lg px-2.5 py-1.5 outline-none cursor-pointer"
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
