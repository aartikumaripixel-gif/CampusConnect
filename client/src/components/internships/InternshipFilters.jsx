import { RotateCcw, Search } from 'lucide-react';
import Button from '../common/Button';

const InternshipFilters = ({ filters, onChange, onReset }) => {
  const handleField = (name) => (e) => {
    onChange({ ...filters, [name]: e.target.value });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {/* Search */}
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleField('search')}
            placeholder="Search by role, company, location, or skill..."
            aria-label="Search internships"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        {/* Location */}
        <input
          type="text"
          name="location"
          value={filters.location}
          onChange={handleField('location')}
          placeholder="Location (e.g. Bengaluru)"
          aria-label="Filter by location"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        />

        {/* Skills */}
        <input
          type="text"
          name="skills"
          value={filters.skills}
          onChange={handleField('skills')}
          placeholder="Skills (e.g. React, Python)"
          aria-label="Filter by skills"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        />

        {/* Work Mode */}
        <select
          name="workMode"
          value={filters.workMode}
          onChange={handleField('workMode')}
          aria-label="Filter by work mode"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        >
          <option value="">All Work Modes</option>
          <option value="Remote">Remote</option>
          <option value="On-site">On-site</option>
          <option value="Hybrid">Hybrid</option>
        </select>

        {/* Opportunity Type */}
        <div className="flex gap-2">
          <select
            name="type"
            value={filters.type}
            onChange={handleField('type')}
            aria-label="Filter by internship type"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            <option value="">All Types</option>
            <option value="Internship">Internship</option>
            <option value="Full-Time Placement">Full-Time Placement</option>
          </select>

          <Button
            variant="secondary"
            size="md"
            onClick={onReset}
            title="Reset filters"
            className="shrink-0 px-3"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InternshipFilters;
