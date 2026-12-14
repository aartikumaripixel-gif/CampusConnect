import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  IndianRupee,
  MapPin,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Spinner from '../../components/common/Spinner';
import ApplyModal from '../../components/applications/ApplyModal';
import { getInternshipByIdRequest } from '../../api/internshipApi';
import { getMyApplicationsRequest } from '../../api/applicationApi';
import { useAuth } from '../../context/AuthContext';
import {
  formatDate,
  getDaysRemainingLabel,
  isDeadlinePassed,
} from '../../utils/formatters';

const InternshipDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [internship, setInternship] = useState(null);
  const [existingApp, setExistingApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyOpen, setApplyOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const [internData, appData] = await Promise.all([
          getInternshipByIdRequest(id),
          getMyApplicationsRequest(),
        ]);

        if (mounted) {
          setInternship(internData.internship);
          const matched = (appData.applications || []).find(
            (app) => app.internship?._id === id
          );
          setExistingApp(matched || null);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load internship details.'
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDetails();
    return () => {
      mounted = false;
    };
  }, [id]);

  const deadlinePassed = internship ? isDeadlinePassed(internship.deadline) : false;
  const isClosed = internship ? internship.status !== 'Open' || deadlinePassed : false;
  const hasApplied = Boolean(existingApp);
  const belowMinCgpa =
    internship &&
    internship.minCgpa > 0 &&
    user?.cgpa !== null &&
    user?.cgpa !== undefined &&
    user.cgpa < internship.minCgpa;

  return (
    <DashboardLayout
      title="Internship Details"
      subtitle="Review role responsibilities, eligibility criteria, and apply"
    >
      <div className="mb-5">
        <Link
          to="/student/internships"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse Internships
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Loading internship details..." />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : internship ? (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {internship.type}
                  </span>
                  <Badge status={internship.status} />
                  {hasApplied && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Applied ({existingApp.status})
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {internship.title}
                </h2>
                <p className="mt-1.5 flex items-center gap-2 text-base font-semibold text-slate-600">
                  <Building2 className="h-5 w-5 text-blue-600" />
                  {internship.company}
                </p>
              </div>

              <div className="flex flex-col items-start gap-2 lg:items-end">
                <Button
                  size="lg"
                  disabled={hasApplied || isClosed}
                  onClick={() => setApplyOpen(true)}
                >
                  {hasApplied
                    ? 'Already Applied'
                    : isClosed
                      ? 'Applications Closed'
                      : 'Apply Now'}
                </Button>
                <span className="text-xs font-medium text-slate-500">
                  {getDaysRemainingLabel(internship.deadline)}
                </span>
              </div>
            </div>

            {/* Key Facts Grid */}
            <div className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-blue-600" />
                  Location &amp; Mode
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {internship.location} ({internship.workMode})
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <IndianRupee className="h-3.5 w-3.5 text-blue-600" />
                  Stipend / CTC
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {internship.stipendOrCtc}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-blue-600" />
                  Duration
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {internship.duration || '6 months'}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-blue-600" />
                  Application Deadline
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {formatDate(internship.deadline)}
                </p>
              </div>
            </div>

            {belowMinCgpa && !hasApplied && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Note: Minimum CGPA requirement is{' '}
                  <strong>{internship.minCgpa}</strong>. Your current profile
                  CGPA is <strong>{user.cgpa}</strong>.
                </span>
              </div>
            )}
          </div>

          {/* Description & Eligibility */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8">
              <h3 className="text-base font-bold text-slate-900">
                Role Description
              </h3>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {internship.description}
              </p>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="text-sm font-bold text-slate-900">
                  Required Skills
                </h3>
                {internship.skillsRequired?.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {internship.skillsRequired.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">
                    No specific skills listed.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
              <h3 className="text-base font-bold text-slate-900">
                Eligibility Criteria
              </h3>

              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                  <Award className="mt-0.5 h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Minimum CGPA
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">
                      {internship.minCgpa > 0
                        ? `${internship.minCgpa} / 10`
                        : 'No minimum CGPA'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                  <GraduationCap className="mt-0.5 h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Eligible Branches
                    </p>
                    {internship.eligibleBranches?.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {internship.eligibleBranches.map((branch) => (
                          <span
                            key={branch}
                            className="rounded bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200"
                          >
                            {branch}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        All branches eligible
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <ApplyModal
        isOpen={applyOpen}
        onClose={() => setApplyOpen(false)}
        internship={internship}
        onSuccess={(createdApp) => setExistingApp(createdApp)}
      />
    </DashboardLayout>
  );
};

export default InternshipDetail;
