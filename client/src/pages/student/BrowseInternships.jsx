import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Briefcase, ChevronLeft, ChevronRight } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import InternshipFilters from '../../components/internships/InternshipFilters';
import InternshipCard from '../../components/internships/InternshipCard';
import ApplyModal from '../../components/applications/ApplyModal';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';
import { getInternshipsRequest } from '../../api/internshipApi';
import { getMyApplicationsRequest } from '../../api/applicationApi';

const INITIAL_FILTERS = {
  search: '',
  location: '',
  skills: '',
  workMode: '',
  type: '',
};

const PAGE_SIZE = 6;

const BrowseInternships = () => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [internships, setInternships] = useState([]);
  const [appliedStatusMap, setAppliedStatusMap] = useState({});
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedInternship, setSelectedInternship] = useState(null);

  const fetchInternships = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const [internData, appData] = await Promise.all([
        getInternshipsRequest(activeFilters),
        getMyApplicationsRequest(),
      ]);

      setInternships(internData.internships || []);

      const nextMap = {};
      for (const app of appData.applications || []) {
        if (app.internship?._id) {
          nextMap[app.internship._id] = app.status;
        }
      }
      setAppliedStatusMap(nextMap);
      setPage(1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load internships. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce text filters slightly so typing doesn't spam API requests
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchInternships(filters);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters, fetchInternships]);

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleApplicationSuccess = (newApplication) => {
    const internshipId =
      newApplication?.internship?._id || newApplication?.internship;
    if (internshipId) {
      setAppliedStatusMap((prev) => ({
        ...prev,
        [internshipId]: newApplication.status || 'Applied',
      }));
    }
  };

  const totalPages = Math.max(1, Math.ceil(internships.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const paginatedInternships = internships.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <DashboardLayout
      title="Browse Internships"
      subtitle="Discover open internships and full-time placement drives"
    >
      <div className="space-y-6">
        <InternshipFilters
          filters={filters}
          onChange={setFilters}
          onReset={handleReset}
        />

        {error && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fetchInternships(filters)}
            >
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" label="Loading internships..." />
          </div>
        ) : internships.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No matching internships found"
            description="Try adjusting your search keywords, location, skills, or work mode filters."
            action={
              <Button variant="secondary" onClick={handleReset}>
                Clear All Filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
              <p>
                Showing{' '}
                <span className="font-semibold text-slate-900">
                  {startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, internships.length)}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-slate-900">
                  {internships.length}
                </span>{' '}
                open opportunities
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {paginatedInternships.map((internship) => (
                <InternshipCard
                  key={internship._id}
                  internship={internship}
                  applicationStatus={appliedStatusMap[internship._id]}
                  onApplyClick={setSelectedInternship}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                    (pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setPage(pageNum)}
                        className={`h-8 w-8 rounded-lg text-xs font-semibold transition-colors ${
                          pageNum === currentPage
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  )}
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <ApplyModal
        isOpen={Boolean(selectedInternship)}
        onClose={() => setSelectedInternship(null)}
        internship={selectedInternship}
        onSuccess={handleApplicationSuccess}
      />
    </DashboardLayout>
  );
};

export default BrowseInternships;
