/**
 * Citizen Dashboard Page (src/pages/Citizen/Dashboard.jsx)
 * 
 * Displays the grid of issues reported by the logged-in citizen with real-time status badges,
 * department tags, image previews, and a button to launch the Issue Report form.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { PlusCircle, Clock, MapPin, AlertCircle, Image as ImageIcon, Tag, CheckCircle2, ShieldAlert } from 'lucide-react';

const CitizenDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch Citizen reported issues on mount
  useEffect(() => {
    const fetchCitizenIssues = async () => {
      try {
        const response = await api.get('/issues');
        if (response.data.success) {
          setIssues(response.data.issues || []);
        }
      } catch (err) {
        console.error('Error fetching citizen issues:', err);
        setError('Failed to load your reported issues.');
      } finally {
        setLoading(false);
      }
    };

    fetchCitizenIssues();
  }, []);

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

  // Helper for priority badge styling
  const getPriorityBadge = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'urgent':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40 font-bold';
      case 'high':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/40';
      case 'medium':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'low':
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 glass-panel p-6 rounded-2xl">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Citizen Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">Track and monitor your reported campus infrastructure problems.</p>
        </div>

        <Link
          to="/citizen/create-issue"
          className="inline-flex items-center justify-center space-x-2 text-xs font-semibold px-4 py-2.5 rounded-xl text-white bg-gradient-to-r from-indigo-600 via-sky-600 to-indigo-600 hover:from-indigo-500 hover:to-sky-500 shadow-lg shadow-indigo-500/25 transition-all duration-200"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report New Issue</span>
        </Link>
      </div>

      {/* Error alert */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl text-xs flex items-center space-x-3">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-slate-400 font-medium">Fetching your issue records...</p>
        </div>
      ) : issues.length === 0 ? (
        /* Empty State */
        <div className="glass-panel p-12 rounded-2xl text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">No Reported Issues Yet</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Everything seems clean! If you spot any broken fan, streetlight, or water leak in campus, submit a report.
            </p>
          </div>
          <Link
            to="/citizen/create-issue"
            className="inline-flex items-center space-x-2 text-xs font-semibold px-4 py-2.5 rounded-xl text-indigo-400 bg-indigo-500/10 border border-indigo-500/30 hover:bg-indigo-500/20 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report First Issue</span>
          </Link>
        </div>
      ) : (
        /* Issues Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {issues.map((issue) => (
            <div key={issue.id} className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between">
              
              {/* Image Header or Placeholder */}
              <div className="h-44 bg-slate-900 relative overflow-hidden">
                {issue.image_url ? (
                  <img
                    src={issue.image_url}
                    alt={issue.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 bg-slate-900/90">
                    <ImageIcon className="w-8 h-8 mb-1 opacity-50" />
                    <span className="text-[10px] text-slate-500">No Photo Attached</span>
                  </div>
                )}

                {/* Priority Chip Overlay */}
                <div className="absolute top-3 left-3">
                  <span className={`text-[10px] uppercase font-semibold px-2.5 py-1 rounded-md border backdrop-blur-md ${getPriorityBadge(issue.priority)}`}>
                    {issue.priority} priority
                  </span>
                </div>

                {/* Status Badge Overlay */}
                <div className="absolute top-3 right-3">
                  <span className={`text-[10px] uppercase font-semibold tracking-wider px-2.5 py-1 rounded-md border backdrop-blur-md ${getStatusBadge(issue.status)}`}>
                    {issue.status}
                  </span>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                    <Tag className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{issue.department_name} — {issue.category_name}</span>
                  </div>

                  <h3 className="text-base font-bold text-white line-clamp-1">{issue.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{issue.description}</p>
                </div>

                {/* Footer Info (Timestamp & Coordinates) */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>{new Date(issue.created_at).toLocaleDateString()}</span>
                  </span>

                  <span className="flex items-center space-x-1 font-mono text-emerald-400/80">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{parseFloat(issue.latitude).toFixed(3)}, {parseFloat(issue.longitude).toFixed(3)}</span>
                  </span>
                </div>

              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default CitizenDashboard;
