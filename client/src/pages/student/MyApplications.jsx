import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  ClipboardList,
  ExternalLink,
  MessageSquare,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { getMyApplicationsRequest } from '../../api/applicationApi';
import { formatDate } from '../../utils/formatters';

const STATUS_TABS = ['All', 'Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [activeStatus, setActiveStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadApplications = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getMyApplicationsRequest();
        if (mounted) {
          setApplications(data.applications || []);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load your applications. Please try again.'
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadApplications();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredApplications =
    activeStatus === 'All'
      ? applications
      : applications.filter((app) => app.status === activeStatus);

  return (
    <DashboardLayout
      title="My Applications"
      subtitle="Track the live status and coordinator remarks for your submitted applications"
    >
      {/* Status Filter Tabs */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((status) => {
          const count =
            status === 'All'
              ? applications.length
              : applications.filter((a) => a.status === status).length;

          return (
            <button
              key={status}
              type="button"
              onClick={() => setActiveStatus(status)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeStatus === status
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{status}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                  activeStatus === status
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Loading your applications..." />
        </div>
      ) : filteredApplications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={
            activeStatus === 'All'
              ? 'You have not applied to any internships yet'
              : `No applications with status "${activeStatus}"`
          }
          description={
            activeStatus === 'All'
              ? 'Browse available internships and submit your first application.'
              : 'Switch filters to view applications in other stages.'
          }
          action={
            activeStatus === 'All' ? (
              <Link to="/student/internships">
                <Button size="sm">
                  <Briefcase className="h-4 w-4" />
                  Browse Internships
                </Button>
              </Link>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setActiveStatus('All')}
              >
                Show All Applications
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">Internship</th>
                    <th className="px-6 py-3.5">Company</th>
                    <th className="px-6 py-3.5">Applied On</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Resume</th>
                    <th className="px-6 py-3.5">Admin Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.map((app) => (
                    <tr
                      key={app._id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <Link
                          to={`/student/internships/${app.internship?._id}`}
                          className="font-semibold text-slate-900 hover:text-blue-600"
                        >
                          {app.internship?.title || 'Internship'}
                        </Link>
                        {app.internship?.stipendOrCtc && (
                          <p className="mt-0.5 text-xs text-slate-500">
                            {app.internship.stipendOrCtc}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        <p className="font-medium">
                          {app.internship?.company || 'N/A'}
                        </p>
                        {app.internship?.location && (
                          <p className="text-xs text-slate-500">
                            {app.internship.location}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                        {formatDate(app.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge status={app.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                        >
                          View Resume
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600 max-w-xs">
                        {app.adminRemarks ? (
                          <span className="inline-flex items-start gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-slate-700">
                            <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                            <span>{app.adminRemarks}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400">No remarks yet</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="space-y-4 md:hidden">
            {filteredApplications.map((app) => (
              <div
                key={app._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/student/internships/${app.internship?._id}`}
                      className="text-base font-bold text-slate-900 hover:text-blue-600"
                    >
                      {app.internship?.title || 'Internship'}
                    </Link>
                    <p className="mt-0.5 text-sm font-medium text-slate-600">
                      {app.internship?.company || 'N/A'}
                    </p>
                  </div>
                  <Badge status={app.status} />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>Applied {formatDate(app.createdAt)}</span>
                  <a
                    href={app.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-blue-600"
                  >
                    Resume
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                {app.adminRemarks && (
                  <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">
                      Remarks:{' '}
                    </span>
                    {app.adminRemarks}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
};

export default MyApplications;
