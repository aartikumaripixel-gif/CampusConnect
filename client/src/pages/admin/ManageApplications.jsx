import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Eye,
  RotateCcw,
  Search,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Select from '../../components/common/Select';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { getInternshipsRequest } from '../../api/internshipApi';
import {
  getInternshipApplicantsRequest,
  updateApplicationStatusRequest,
} from '../../api/applicationApi';
import { formatDate } from '../../utils/formatters';

const APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
];

const ManageApplications = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialInternshipId = searchParams.get('internshipId') || 'all';

  const [internships, setInternships] = useState([]);
  const [internshipFilter, setInternshipFilter] = useState(initialInternshipId);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [updatingId, setUpdatingId] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [modalStatus, setModalStatus] = useState('Applied');
  const [modalRemarks, setModalRemarks] = useState('');

  const loadData = useCallback(async (selectedInternshipId, status) => {
    setLoading(true);
    setError('');
    try {
      const internRes = await getInternshipsRequest({ status: 'all' });
      const allInternships = internRes.internships || [];
      setInternships(allInternships);

      if (selectedInternshipId !== 'all') {
        const appRes = await getInternshipApplicantsRequest(
          selectedInternshipId,
          status
        );
        const enriched = (appRes.applications || []).map((app) => ({
          ...app,
          internship: appRes.internship,
        }));
        setApplications(enriched);
      } else {
        const responses = await Promise.all(
          allInternships.map((item) =>
            getInternshipApplicantsRequest(item._id, status)
          )
        );
        const merged = responses
          .flatMap((res) =>
            (res.applications || []).map((app) => ({
              ...app,
              internship: res.internship,
            }))
          )
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        setApplications(merged);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load student applications.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(internshipFilter, statusFilter);
  }, [internshipFilter, statusFilter, loadData]);

  const handleInternshipFilterChange = (value) => {
    setInternshipFilter(value);
    if (value === 'all') {
      searchParams.delete('internshipId');
    } else {
      searchParams.set('internshipId', value);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredApplications = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return applications;

    return applications.filter((app) => {
      const studentName = (app.student?.name || '').toLowerCase();
      const studentEmail = (app.student?.email || '').toLowerCase();
      const company = (app.internship?.company || '').toLowerCase();
      const roleTitle = (app.internship?.title || '').toLowerCase();
      return (
        studentName.includes(query) ||
        studentEmail.includes(query) ||
        company.includes(query) ||
        roleTitle.includes(query)
      );
    });
  }, [applications, searchQuery]);

  const handleStatusUpdate = async (applicationId, nextStatus, remarks) => {
    setUpdatingId(applicationId);
    setError('');
    setFeedback('');
    try {
      const payload = { status: nextStatus };
      if (remarks !== undefined) {
        payload.adminRemarks = remarks;
      }

      const data = await updateApplicationStatusRequest(applicationId, payload);
      const updated = data.application;

      setApplications((prev) =>
        prev
          .map((item) =>
            item._id === applicationId
              ? {
                  ...item,
                  status: updated.status,
                  adminRemarks: updated.adminRemarks,
                }
              : item
          )
          .filter((item) =>
            statusFilter ? item.status === statusFilter : true
          )
      );

      if (selectedApp?._id === applicationId) {
        setSelectedApp((prev) =>
          prev
            ? {
                ...prev,
                status: updated.status,
                adminRemarks: updated.adminRemarks,
              }
            : null
        );
      }

      setFeedback(
        `Updated ${updated.student?.name || 'applicant'}'s status to "${updated.status}".`
      );
      return true;
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update application status.'
      );
      return false;
    } finally {
      setUpdatingId('');
    }
  };

  const openDetailsModal = (app) => {
    setSelectedApp(app);
    setModalStatus(app.status);
    setModalRemarks(app.adminRemarks || '');
  };

  const handleModalSave = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    const ok = await handleStatusUpdate(
      selectedApp._id,
      modalStatus,
      modalRemarks
    );
    if (ok) {
      setSelectedApp(null);
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('');
    handleInternshipFilterChange('all');
  };

  return (
    <DashboardLayout
      title="Applicant Management"
      subtitle="Review student applications, inspect resumes, and update shortlisting decisions"
    >
      <div className="space-y-6">
        {/* Filters */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by student name or company..."
                aria-label="Search applicants"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <select
              value={internshipFilter}
              onChange={(e) => handleInternshipFilterChange(e.target.value)}
              aria-label="Filter by internship"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="all">All Internships</option>
              {internships.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.company} — {item.title}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by application status"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="">All Application Statuses</option>
              {APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                {filteredApplications.length} application
                {filteredApplications.length === 1 ? '' : 's'}
              </span>
              <Button variant="secondary" size="sm" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
            </div>
          </div>
        </div>

        {feedback && (
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{feedback}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" label="Loading applications..." />
          </div>
        ) : filteredApplications.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No applications found"
            description="No student applications match the selected internship, status, or search filter."
            action={
              <Button variant="secondary" onClick={handleReset}>
                Clear Filters
              </Button>
            }
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:block">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3.5">Student</th>
                      <th className="px-5 py-3.5">Internship &amp; Company</th>
                      <th className="px-5 py-3.5">Applied On</th>
                      <th className="px-5 py-3.5">Resume</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredApplications.map((app) => (
                      <tr
                        key={app._id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            {app.student?.name || 'Student'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {app.student?.email}
                            {app.student?.branch ? ` · ${app.student.branch}` : ''}
                            {app.student?.cgpa !== undefined &&
                            app.student?.cgpa !== null
                              ? ` · ${app.student.cgpa} CGPA`
                              : ''}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-900">
                            {app.internship?.title || 'Internship'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {app.internship?.company || 'N/A'}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600 whitespace-nowrap">
                          {formatDate(app.createdAt)}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <a
                            href={app.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                          >
                            Resume
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Badge status={app.status} />
                            <select
                              aria-label={`Change status for ${app.student?.name}`}
                              value={app.status}
                              disabled={updatingId === app._id}
                              onChange={(e) =>
                                handleStatusUpdate(app._id, e.target.value)
                              }
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none disabled:opacity-50"
                            >
                              {APPLICATION_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openDetailsModal(app)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-4 lg:hidden">
              {filteredApplications.map((app) => (
                <div
                  key={app._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {app.student?.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {app.student?.email}
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {app.internship?.title} · {app.internship?.company}
                      </p>
                    </div>
                    <Badge status={app.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>Applied {formatDate(app.createdAt)}</span>
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-blue-600"
                    >
                      View Resume
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <select
                      aria-label={`Change status for ${app.student?.name}`}
                      value={app.status}
                      disabled={updatingId === app._id}
                      onChange={(e) =>
                        handleStatusUpdate(app._id, e.target.value)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                    >
                      {APPLICATION_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openDetailsModal(app)}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Applicant Details & Status/Remarks Modal */}
      <Modal
        isOpen={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp?.student?.name || 'Applicant Details'}
        subtitle={
          selectedApp
            ? `${selectedApp.internship?.title} at ${selectedApp.internship?.company}`
            : ''
        }
        maxWidth="max-w-xl"
      >
        {selectedApp && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/50 px-4 py-3">
              <div>
                <p className="text-xs font-medium text-slate-500">Student Name</p>
                <p className="text-sm font-bold text-slate-900">
                  {selectedApp.student?.name || 'N/A'}
                </p>
              </div>
              <div className="text-right">
                <p className="mb-1 text-xs font-medium text-slate-500">
                  Application Status
                </p>
                <Badge status={selectedApp.status} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="font-medium text-slate-900 break-all">
                  {selectedApp.student?.email || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Roll Number</p>
                <p className="font-medium text-slate-900">
                  {selectedApp.student?.rollNumber || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Branch</p>
                <p className="font-medium text-slate-900">
                  {selectedApp.student?.branch || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Graduation Year</p>
                <p className="font-medium text-slate-900">
                  {selectedApp.student?.graduationYear || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">CGPA</p>
                <p className="font-medium text-slate-900">
                  {selectedApp.student?.cgpa !== undefined &&
                  selectedApp.student?.cgpa !== null
                    ? selectedApp.student.cgpa
                    : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Applied Date</p>
                <p className="font-medium text-slate-900">
                  {formatDate(selectedApp.createdAt)}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-slate-500">Resume URL</p>
                {selectedApp.resumeUrl ? (
                  <a
                    href={selectedApp.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline break-all"
                  >
                    <span>{selectedApp.resumeUrl}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                ) : (
                  <p className="text-xs text-slate-500">Not provided</p>
                )}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Skills
              </p>
              {selectedApp.student?.skills?.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selectedApp.student.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-sm text-slate-500">No skills listed.</p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Cover Note
              </p>
              <p className="mt-1.5 rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-700">
                {selectedApp.coverNote || 'No cover note provided.'}
              </p>
            </div>

            <form
              onSubmit={handleModalSave}
              className="space-y-4 border-t border-slate-200 pt-4"
            >
              <Select
                label="Application Status"
                id="modal-status"
                name="status"
                value={modalStatus}
                onChange={(e) => setModalStatus(e.target.value)}
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </Select>

              <div className="space-y-1.5">
                <label
                  htmlFor="modal-remarks"
                  className="block text-sm font-medium text-slate-700"
                >
                  Admin Remarks (Optional)
                </label>
                <textarea
                  id="modal-remarks"
                  rows={3}
                  maxLength={500}
                  value={modalRemarks}
                  onChange={(e) => setModalRemarks(e.target.value)}
                  placeholder="Share interview schedule, feedback, or next steps..."
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  variant="secondary"
                  onClick={() => setSelectedApp(null)}
                  disabled={updatingId === selectedApp._id}
                >
                  Close
                </Button>
                <Button
                  type="submit"
                  loading={updatingId === selectedApp._id}
                >
                  Update Decision
                </Button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default ManageApplications;
