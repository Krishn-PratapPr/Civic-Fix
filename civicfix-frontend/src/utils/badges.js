/**
 * Shared Status, Priority, and Role Badge Helpers (src/utils/badges.js)
 *
 * High-readability, muted pill styles (soft pastel background, dark matching text, 1px border).
 */

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Reported':
    case 'Pending':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Under Review':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Assigned':
    case 'In Progress':
      return 'bg-blue-50 text-blue-800 border-blue-200';
    case 'Resolved':
    case 'Verified':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

export const getPriorityBadgeClass = (priority) => {
  switch (priority?.toLowerCase()) {
    case 'urgent':
    case 'high':
      return 'bg-red-50 text-red-800 border-red-200';
    case 'medium':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'low':
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

export const getRoleBadgeClass = (role) => {
  switch (role) {
    case 'admin':
      return 'bg-red-50 text-red-800 border-red-200';
    case 'staff':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'citizen':
    default:
      return 'bg-blue-50 text-blue-800 border-blue-200';
  }
};
