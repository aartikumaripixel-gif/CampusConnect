import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileText,
  Sparkles,
  UserCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { getInternshipsRequest } from '../../api/internshipApi';
import { getMyApplicationsRequest } from '../../api/applicationApi';
import { formatDate } from '../../utils/formatters';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [internData, appData] = await Promise.all([
          getInternshipsRequest(),
          getMyApplicationsRequest(),
        ]);

        if (mounted) {
          setInternships(internData.internships || []);
          setApplications(appData.applications || []);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load dashboard summary. Please try again.'
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  const totalApplications = applications.length;
  const shortlistedCount = applications.filter(
    (app) => app.status === 'Shortlisted'
  ).length;
  const selectedCount = applications.filter(
    (app) => app.status === 'Selected'
  ).length;
  const availableInternshipsCount = internships.length;

  const recentInternships = internships.slice(0, 4);
  const recentApplications = applications.slice(0, 4);

  const stats = [
    {
      label: 'Total Applications',
      value: totalApplications,
      icon: FileText,
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Shortlisted',
      value: shortlistedCount,
      icon: Sparkles,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Selected',
      value: selectedCount,
      icon: Award,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Available Internships',
      value: availableInternshipsCount,
      icon: Briefcase,
      accent: 'bg-sky-50 text-sky-600',
    },
  ];

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle="Overview of your placement profile, applications, and latest opportunities"
    >
      {/* Welcome Banner */}
      <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
              CampusConnect Student Portal
            </p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
              Welcome back, {user?.name || 'Student'}!
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-blue-100">
              Explore newly posted internships, keep your academic profile up to date, and monitor your application milestones in one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/student/internships">
              <Button
                variant="secondary"
                className="border-white text-blue-700 hover:bg-blue-50"
              >
                <Briefcase className="h-4 w-4" />
                Browse Internships
              </Button>
            </Link>
            <Link to="/student/applications">
              <Button
                variant="outline"
                className="border-blue-200 text-white hover:bg-blue-500/30"
              >
                <ClipboardList className="h-4 w-4" />
                My Applications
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
          <Spinner size="lg" label="Loading your dashboard..." />
        </div>
      ) : (
        <>
          {/* KPI Stat Cards */}
          <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ label, value, icon: Icon, accent }) => (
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
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${accent}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            ))}
          </section>

          {/* Profile Summary + Quick Actions */}
          <section className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <UserCircle className="h-5 w-5 text-blue-600" />
                  <h2 className="text-base font-bold text-slate-900">
                    Profile Summary
                  </h2>
                </div>
                <Link
                  to="/student/profile"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Edit Profile
                </Link>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Roll Number</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {user?.rollNumber || 'Not set'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Branch</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {user?.branch || 'Not set'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Graduation Year</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {user?.graduationYear || 'Not set'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">CGPA</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {user?.cgpa !== null && user?.cgpa !== undefined
                      ? user.cgpa
                      : 'Not set'}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-500">Skills</p>
                {user?.skills?.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {user.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-slate-400">
                    No skills listed yet.
                  </p>
                )}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-500">Default Resume</p>
                {user?.resumeUrl ? (
                  <a
                    href={user.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    View Saved Resume
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <p className="mt-1 text-xs text-amber-600">
                    Add your resume link in Profile for faster applications.
                  </p>
                )}
              </div>
            </div>

            {/* Recent Applications */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-base font-bold text-slate-900">
                  Recent Applications
                </h2>
                <Link
                  to="/student/applications"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  View All
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {recentApplications.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    icon={ClipboardList}
                    title="No applications submitted yet"
                    description="Start applying to open internships to track your shortlisting and interview progress here."
                    action={
                      <Link to="/student/internships">
                        <Button size="sm">Explore Internships</Button>
                      </Link>
                    }
                  />
                </div>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {recentApplications.map((app) => (
                    <div
                      key={app._id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                    >
                      <div className="min-w-0">
                        <Link
                          to={`/student/internships/${app.internship?._id}`}
                          className="block truncate text-sm font-semibold text-slate-900 hover:text-blue-600"
                        >
                          {app.internship?.title || 'Internship'}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {app.internship?.company} · Applied{' '}
                          {formatDate(app.createdAt)}
                        </p>
                      </div>
                      <Badge status={app.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Recently Added Internships */}
          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Recently Added Internships
                </h2>
                <p className="text-xs text-slate-500">
                  Latest open opportunities from campus recruiters
                </p>
              </div>
              <Link
                to="/student/internships"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                View All ({availableInternshipsCount})
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recentInternships.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={Briefcase}
                  title="No open internships right now"
                  description="Check back soon for new internship and placement drives."
                />
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {recentInternships.map((item) => {
                  const applied = applications.some(
                    (app) => app.internship?._id === item._id
                  );

                  return (
                    <div
                      key={item._id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition-colors hover:border-blue-200 hover:bg-blue-50/30"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-bold text-slate-900">
                              {item.title}
                            </h3>
                            <p className="text-xs font-medium text-slate-600">
                              {item.company} · {item.location} ({item.workMode})
                            </p>
                          </div>
                          <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
                            {item.stipendOrCtc}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3">
                        <span className="text-xs text-slate-500">
                          Deadline: {formatDate(item.deadline)}
                        </span>
                        <div className="flex items-center gap-2">
                          {applied && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Applied
                            </span>
                          )}
                          <Link to={`/student/internships/${item._id}`}>
                            <Button variant="secondary" size="sm">
                              Details
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </DashboardLayout>
  );
};

export default StudentDashboard;
