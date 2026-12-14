export const formatDate = (dateValue) => {
  if (!dateValue) return 'N/A';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const isDeadlinePassed = (deadlineValue) => {
  if (!deadlineValue) return false;
  return new Date(deadlineValue).getTime() < Date.now();
};

export const getDaysRemainingLabel = (deadlineValue) => {
  if (!deadlineValue) return '';
  const diffMs = new Date(deadlineValue).getTime() - Date.now();
  if (diffMs < 0) return 'Deadline passed';
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Closes today';
  if (days === 1) return '1 day left';
  return `${days} days left`;
};

export const STATUS_BADGE_VARIANTS = {
  Applied: 'bg-blue-50 text-blue-700 ring-blue-200',
  Shortlisted: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  Interview: 'bg-amber-50 text-amber-700 ring-amber-200',
  Selected: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Rejected: 'bg-red-50 text-red-700 ring-red-200',
  Open: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Closed: 'bg-slate-100 text-slate-600 ring-slate-200',
};
