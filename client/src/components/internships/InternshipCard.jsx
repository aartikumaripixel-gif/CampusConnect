import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
} from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import {
  formatDate,
  getDaysRemainingLabel,
  isDeadlinePassed,
} from '../../utils/formatters';

const InternshipCard = ({ internship, applicationStatus, onApplyClick }) => {
  const deadlinePassed = isDeadlinePassed(internship.deadline);
  const isClosed = internship.status !== 'Open' || deadlinePassed;
  const hasApplied = Boolean(applicationStatus);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-blue-200 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
              {internship.type}
            </span>
            <h3 className="mt-2 line-clamp-1 text-base font-bold text-slate-900">
              {internship.title}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-600">
              <Building2 className="h-4 w-4 shrink-0 text-blue-600" />
              <span className="truncate">{internship.company}</span>
            </p>
          </div>
          <Badge status={internship.status} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">
              {internship.location} · {internship.workMode}
            </span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <IndianRupee className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate font-semibold text-slate-900">
              {internship.stipendOrCtc}
            </span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{internship.duration || '6 months'}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">
              Due {formatDate(internship.deadline)}
            </span>
          </div>
        </div>

        {internship.skillsRequired?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {internship.skillsRequired.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
              >
                {skill}
              </span>
            ))}
            {internship.skillsRequired.length > 4 && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                +{internship.skillsRequired.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <span
          className={`text-xs font-medium ${
            deadlinePassed ? 'text-red-600' : 'text-slate-500'
          }`}
        >
          {getDaysRemainingLabel(internship.deadline)}
        </span>

        <div className="flex items-center gap-2">
          <Link to={`/student/internships/${internship._id}`}>
            <Button variant="secondary" size="sm">
              View Details
            </Button>
          </Link>

          {hasApplied ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {applicationStatus}
            </span>
          ) : (
            onApplyClick && (
              <Button
                size="sm"
                disabled={isClosed}
                onClick={() => onApplyClick(internship)}
              >
                Apply
              </Button>
            )
          )}
        </div>
      </div>
    </article>
  );
};

export default InternshipCard;
