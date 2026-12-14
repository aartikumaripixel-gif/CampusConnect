import { STATUS_BADGE_VARIANTS } from '../../utils/formatters';

const Badge = ({ status, children, className = '' }) => {
  const style =
    STATUS_BADGE_VARIANTS[status] ||
    'bg-slate-100 text-slate-700 ring-slate-200';

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style} ${className}`}
    >
      {children || status}
    </span>
  );
};

export default Badge;
