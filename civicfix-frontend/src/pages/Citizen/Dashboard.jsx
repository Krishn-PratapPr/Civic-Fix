/**
 * Citizen Dashboard Page (src/pages/Citizen/Dashboard.jsx)
 *
 * Displays a summary stat strip and the grid of issues reported by the logged-in citizen
 * with status/priority pills, department tags, image previews, and a quick report CTA.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  PlusCircle,
  Clock,
  MapPin,
  AlertCircle,
  Image as ImageIcon,
  Tag,
  CheckCircle2,
  Layers,
  Wrench
} from 'lucide-react';
import { getStatusBadgeClass, getPriorityBadgeClass } from '../../utils/badges';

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

  // Summary metrics
  const totalCount = issues.length;
  const pendingCount = issues.filter((i) => ['Reported', 'Under Review'].includes(i.status)).length;
  const inProgressCount = issues.filter((i) => ['Assigned', 'In Progress'].includes(i.status)).length;
  const resolvedCount = issues.filter((i) => ['Resolved', 'Verified'].includes(i.status)).length;

  const summaryStats = [
    {
      label: 'Total Reported',
      value: totalCount,
      icon: Layers,
      iconClass: 'bg-blue-50 text-[var(--brand-primary)] border-blue-200'
    },
    {
      label: 'Pending Review',
      value: pendingCount,
      icon: Clock,
      iconClass: 'bg-amber-50 text-amber-700 border-amber-200'
    },
    {
      label: 'In Progress',
      value: inProgressCount,
      icon: Wrench,
      iconClass: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      label: 'Resolved',
      value: resolvedCount,
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Citizen Dashboard
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Track and monitor your reported campus infrastructure issues.
          </p>
        </div>

        <Link to="/citizen/create-issue" className="civic-btn-primary shrink-0">
          <PlusCircle className="w-4 h-4" />
          <span>Report New Issue</span>
        </Link>
      </div>

      {/* Summary Stat Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryStats.map((stat) => {
          const IconComponent = stat.icon;
          return (
            <div key={stat.label} className="civic-card p-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">{stat.label}</p>
                <p className="text-2xl font-bold text-[var(--text-primary)] mt-1 tabular-nums">
                  {stat.value}
                </p>
              </div>
              <div
                className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${stat.iconClass}`}
              >
                <IconComponent className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading / Empty / Grid */}
      {loading ? (
        <div className="civic-card py-16 flex flex-col items-center justify-center gap-3">
          <div className="w-8 h-8 border-2 border-[var(--brand-primary)] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[var(--text-secondary)] font-medium">
            Loading your reported issues...
          </p>
        </div>
      ) : issues.length === 0 ? (
        <div className="civic-card p-12 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[var(--brand-primary)]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              No Reported Issues Yet
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
              Everything looks clear. If you spot a broken fixture, streetlight, or water leak on
              campus, submit a report so maintenance can respond.
            </p>
          </div>
          <div>
            <Link to="/citizen/create-issue" className="civic-btn-primary">
              <PlusCircle className="w-4 h-4" />
              <span>Report First Issue</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {issues.map((issue) => (
            <article
              key={issue.id}
              className="civic-card overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              {/* Image Thumbnail */}
              <div className="h-44 bg-slate-100 border-b border-[var(--border-subtle)] relative overflow-hidden">
                {issue.image_url ? (
                  <img
                    src={issue.image_url}
                    alt={issue.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                    <ImageIcon className="w-7 h-7 mb-1.5" />
                    <span className="text-xs font-medium">No photo attached</span>
                  </div>
                )}

                {/* Priority & Status Pills */}
                <div className="absolute top-3 left-3">
                  <span
                    className={`inline-flex items-center text-[11px] font-semibold capitalize px-2.5 py-0.5 rounded-full border shadow-sm ${getPriorityBadgeClass(issue.priority)}`}
                  >
                    {issue.priority} priority
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  <span
                    className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shadow-sm ${getStatusBadgeClass(issue.status)}`}
                  >
                    {issue.status}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <Tag className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
                    <span className="truncate">
                      {issue.department_name} — {issue.category_name}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-[var(--text-primary)] line-clamp-1">
                    {issue.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                    {issue.description}
                  </p>
                </div>

                {/* Footer Metadata */}
                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{new Date(issue.created_at).toLocaleDateString()}</span>
                  </span>

                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-secondary)]">
                    <MapPin className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                    <span>
                      {parseFloat(issue.latitude).toFixed(3)},{' '}
                      {parseFloat(issue.longitude).toFixed(3)}
                    </span>
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default CitizenDashboard;
