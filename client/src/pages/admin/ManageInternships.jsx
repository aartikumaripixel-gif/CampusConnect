import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import InternshipFormModal from '../../components/internships/InternshipFormModal';
import {
  deleteInternshipRequest,
  getInternshipsRequest,
  updateInternshipRequest,
} from '../../api/internshipApi';
import { formatDate } from '../../utils/formatters';

const INITIAL_FILTERS = {
  search: '',
  status: 'all',
  workMode: '',
  type: '',
};

const ManageInternships = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingInternship, setEditingInternship] = useState(null);
  const [deletingTarget, setDeletingTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState('');

  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      setEditingInternship(null);
      setFormOpen(true);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('create');
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const fetchInternships = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const data = await getInternshipsRequest(activeFilters);
      setInternships(data.internships || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load internship postings.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchInternships(filters);
    }, 220);
    return () => clearTimeout(timer);
  }, [filters, fetchInternships]);

  const handleOpenCreate = () => {
    setError('');
    setEditingInternship(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (internship) => {
    setError('');
    setEditingInternship(internship);
    setFormOpen(true);
  };

  const handleSaved = (savedInternship, wasEdit) => {
    setError('');
    setFeedback(
      wasEdit
        ? `Updated "${savedInternship.title}" at ${savedInternship.company}.`
        : `Created "${savedInternship.title}" at ${savedInternship.company}.`
    );
    fetchInternships(filters);
  };

  const handleToggleStatus = async (internship) => {
    const nextStatus = internship.status === 'Open' ? 'Closed' : 'Open';
    setTogglingId(internship._id);
    setError('');
    setFeedback('');
    try {
      const data = await updateInternshipRequest(internship._id, {
        status: nextStatus,
      });
      setInternships((prev) =>
        prev
          .map((item) =>
            item._id === internship._id ? data.internship : item
          )
          .filter((item) =>
            filters.status === 'all' ? true : item.status === filters.status
          )
      );
      setFeedback(
        `Changed "${internship.title}" status to ${nextStatus}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update internship status.'
      );
    } finally {
      setTogglingId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTarget) return;
    setDeleting(true);
    setError('');
    setFeedback('');
    try {
      await deleteInternshipRequest(deletingTarget._id);
      setInternships((prev) =>
        prev.filter((item) => item._id !== deletingTarget._id)
      );
      setFeedback(
        `Deleted "${deletingTarget.title}" at ${deletingTarget.company}.`
      );
      setDeletingTarget(null);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to delete internship.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="Manage Internships"
      subtitle="Create, edit, publish/close, and manage campus internship postings"
    >
      <div className="space-y-6">
        {/* Top Action & Filter Bar */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-600">
              Showing{' '}
              <span className="font-bold text-slate-900">
                {internships.length}
              </span>{' '}
              posting{internships.length === 1 ? '' : 's'}
            </p>
            <Button onClick={handleOpenCreate}>
              <Plus className="h-4 w-4" />
              Add Internship
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                placeholder="Search by title, company, location, or skill..."
                aria-label="Search internships"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <select
              value={filters.status}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, status: e.target.value }))
              }
              aria-label="Filter by status"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="all">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>

            <select
              value={filters.workMode}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, workMode: e.target.value }))
              }
              aria-label="Filter by work mode"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="">All Work Modes</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
            </select>

            <div className="flex gap-2">
              <select
                value={filters.type}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, type: e.target.value }))
                }
                aria-label="Filter by type"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="">All Types</option>
                <option value="Internship">Internship</option>
                <option value="Full-Time Placement">Full-Time Placement</option>
              </select>

              <Button
                variant="secondary"
                onClick={() => setFilters(INITIAL_FILTERS)}
                title="Reset filters"
                className="shrink-0 px-3"
              >
                <RotateCcw className="h-4 w-4" />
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
            <Spinner size="lg" label="Loading internships..." />
          </div>
        ) : internships.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No internships match your filters"
            description="Add a new campus internship drive or adjust your search criteria."
            action={
              <Button onClick={handleOpenCreate}>
                <Plus className="h-4 w-4" />
                Add Internship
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
                      <th className="px-5 py-3.5">Role &amp; Company</th>
                      <th className="px-5 py-3.5">Location / Mode</th>
                      <th className="px-5 py-3.5">Stipend / CTC</th>
                      <th className="px-5 py-3.5">Deadline</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {internships.map((item) => (
                      <tr
                        key={item._id}
                        className="transition-colors hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            {item.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.company} · {item.type}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600">
                          <p className="font-medium text-slate-800">
                            {item.location}
                          </p>
                          <p>{item.workMode}</p>
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-slate-900 whitespace-nowrap">
                          {item.stipendOrCtc}
                          {item.minCgpa > 0 && (
                            <p className="font-normal text-slate-500">
                              Min CGPA {item.minCgpa}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600 whitespace-nowrap">
                          {formatDate(item.deadline)}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <Badge status={item.status} />
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              to={`/admin/applications?internshipId=${item._id}`}
                              title="View Applicants"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Users className="h-3.5 w-3.5 text-blue-600" />
                              Applicants
                            </Link>
                            <button
                              type="button"
                              disabled={togglingId === item._id}
                              onClick={() => handleToggleStatus(item)}
                              title={
                                item.status === 'Open'
                                  ? 'Close posting'
                                  : 'Reopen posting'
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                              {item.status === 'Open' ? (
                                <ToggleRight className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <ToggleLeft className="h-4 w-4 text-slate-400" />
                              )}
                              {item.status === 'Open' ? 'Close' : 'Reopen'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(item)}
                              aria-label={`Edit ${item.title}`}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingTarget(item)}
                              aria-label={`Delete ${item.title}`}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile/Tablet Cards */}
            <div className="space-y-4 lg:hidden">
              {internships.map((item) => (
                <div
                  key={item._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600">
                        {item.company} · {item.location} ({item.workMode})
                      </p>
                    </div>
                    <Badge status={item.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                    <span className="font-semibold text-slate-900">
                      {item.stipendOrCtc}
                    </span>
                    <span>Due {formatDate(item.deadline)}</span>
                    <span>{item.type}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    <Link to={`/admin/applications?internshipId=${item._id}`}>
                      <Button variant="secondary" size="sm">
                        Applicants
                      </Button>
                    </Link>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={togglingId === item._id}
                      onClick={() => handleToggleStatus(item)}
                    >
                      {item.status === 'Open' ? 'Close' : 'Reopen'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleOpenEdit(item)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setDeletingTarget(item)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Modal */}
      <InternshipFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingInternship={editingInternship}
        onSaved={handleSaved}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingTarget)}
        onClose={() => !deleting && setDeletingTarget(null)}
        title="Delete Internship"
        subtitle="This action cannot be undone"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to delete{' '}
          <strong className="text-slate-900">{deletingTarget?.title}</strong> at{' '}
          <strong className="text-slate-900">{deletingTarget?.company}</strong>?
          All associated student applications for this posting will also be removed.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={() => setDeletingTarget(null)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={deleting}
            onClick={handleConfirmDelete}
          >
            {deleting ? 'Deleting...' : 'Delete Posting'}
          </Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageInternships;
