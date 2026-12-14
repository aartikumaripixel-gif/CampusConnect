import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  FolderLock,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { getAdminStatsRequest } from '../../api/applicationApi';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatters';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadStats = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getAdminStatsRequest();
        if (mounted) {
          setStats(data.stats);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load placement statistics.'
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadStats();
    return () => {
      mounted = false;
    };
  }, []);

  const primaryMetricCards = stats
    ? [
        {
          label: 'Total Registered Students',
          value: stats.totalStudents ?? 0,
          icon: Users,
          accent: 'bg-blue-50 text-blue-600',
        },
        {
          label: 'Total Internships',
          value: stats.totalInternships ?? 0,
          icon: Briefcase,
          accent: 'bg-sky-50 text-sky-600',
        },
        {
          label: 'Open Internships',
          value: stats.openInternships ?? 0,
          icon: CheckCircle2,
          accent: 'bg-emerald-50 text-emerald-600',
        },
        {
          label: 'Closed Internships',
          value: stats.closedInternships ?? 0,
          icon: FolderLock,
          accent: 'bg-slate-100 text-slate-600',
        },
      ]
    : [];

  const applicationMetricCards = stats
    ? [
        {
          label: 'Total Applications',
          value: stats.totalApplications ?? 0,
          icon: ClipboardList,
          accent: 'bg-blue-50 text-blue-700',
        },
        {
          label: 'Shortlisted Candidates',
          value: stats.statusBreakdown?.Shortlisted ?? 0,
          icon: Sparkles,
          accent: 'bg-indigo-50 text-indigo-600',
        },
        {
          label: 'Selected Candidates',
          value: stats.statusBreakdown?.Selected ?? 0,
          icon: Award,
          accent: 'bg-emerald-50 text-emerald-700',
        },
      ]
    : [];

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Placement cell overview, drive metrics, and recent applicant activity"
    >
      {/* Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-blue-800 to-blue-600 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
              Placement Cell Coordinator Portal
            </p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
              Welcome, {user?.name || 'Admin'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-blue-100">
              Manage campus internship drives, review incoming student applications, and update shortlisting decisions in real time.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/admin/internships?create=true">
              <Button
                variant="secondary"
                className="border-white text-blue-700 hover:bg-blue-50"
              >
                <Plus className="h-4 w-4" />
                Add Internship
              </Button>
            </Link>
            <Link to="/admin/applications">
              <Button
                variant="outline"
                className="border-blue-200 text-white hover:bg-blue-500/30"
              >
                Review Applicants
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Loading placement analytics..." />
        </div>
      ) : stats ? (
        <>
          {/* KPI Metrics Grid */}
          <section className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {primaryMetricCards.map(({ label, value, icon: Icon, accent }) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {label}
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900">
                      {value}
                    </p>
                  </div>
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {applicationMetricCards.map(({ label, value, icon: Icon, accent }) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {label}
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900">
                      {value}
                    </p>
                  </div>
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Status Breakdown + Recent Applications */}
          <section className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Pipeline Breakdown */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
              <h3 className="text-base font-bold text-slate-900">
                Application Pipeline
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Candidate distribution across stages
              </p>

              <div className="mt-5 space-y-3">
                {['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'].map(
                  (stage) => (
                    <div
                      key={stage}
                      className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                    >
                      <Badge status={stage} />
                      <span className="text-base font-bold text-slate-900">
                        {stats.statusBreakdown?.[stage] ?? 0}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Recent Applications */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Recent Applications
                  </h3>
                  <p className="text-xs text-slate-500">
                    Latest student submissions across all postings
                  </p>
                </div>
                <Link
                  to="/admin/applications"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Manage All
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {!stats.recentApplications || stats.recentApplications.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    icon={ClipboardList}
                    title="No student applications yet"
                    description="Applications submitted by students will appear here for review."
                  />
                </div>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                    <thead className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="py-3 pr-4">Student</th>
                        <th className="py-3 pr-4">Role &amp; Company</th>
                        <th className="py-3 pr-4">Date</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stats.recentApplications.map((app) => (
                        <tr key={app._id}>
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-slate-900">
                              {app.student?.name || 'Student'}
                            </p>
                            <p className="text-xs text-slate-500">
                              {app.student?.branch || 'N/A'}
                              {app.student?.cgpa !== undefined &&
                              app.student?.cgpa !== null
                                ? ` · ${app.student.cgpa} CGPA`
                                : ''}
                            </p>
                          </td>
                          <td className="py-3.5 pr-4">
                            <p className="font-medium text-slate-800">
                              {app.internship?.title || 'Role'}
                            </p>
                            <p className="text-xs text-slate-500">
                              {app.internship?.company}
                            </p>
                          </td>
                          <td className="py-3.5 pr-4 text-xs text-slate-500 whitespace-nowrap">
                            {formatDate(app.createdAt)}
                          </td>
                          <td className="py-3.5 pr-4 whitespace-nowrap">
                            <Badge status={app.status} />
                          </td>
                          <td className="py-3.5 text-right whitespace-nowrap">
                            <Link
                              to={
                                app.internship?._id
                                  ? `/admin/applications?internshipId=${app.internship._id}`
                                  : '/admin/applications'
                              }
                              className="text-xs font-semibold text-blue-600 hover:underline"
                            >
                              Review
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </>
      ) : null}
    </DashboardLayout>
  );
};

export default AdminDashboard;
