import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Select from '../common/Select';
import Button from '../common/Button';
import {
  createInternshipRequest,
  updateInternshipRequest,
} from '../../api/internshipApi';

const EMPTY_FORM = {
  title: '',
  company: '',
  location: '',
  workMode: 'On-site',
  type: 'Internship',
  stipendOrCtc: '',
  duration: '6 months',
  deadline: '',
  minCgpa: '0',
  eligibleBranchesText: '',
  skillsRequiredText: '',
  description: '',
  status: 'Open',
};

const toDateInputValue = (dateVal) => {
  if (!dateVal) return '';
  const date = new Date(dateVal);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const InternshipFormModal = ({ isOpen, onClose, editingInternship, onSaved }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(editingInternship?._id);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingInternship) {
      setForm({
        title: editingInternship.title || '',
        company: editingInternship.company || '',
        location: editingInternship.location || '',
        workMode: editingInternship.workMode || 'On-site',
        type: editingInternship.type || 'Internship',
        stipendOrCtc: editingInternship.stipendOrCtc || '',
        duration: editingInternship.duration || '6 months',
        deadline: toDateInputValue(editingInternship.deadline),
        minCgpa:
          editingInternship.minCgpa !== undefined && editingInternship.minCgpa !== null
            ? String(editingInternship.minCgpa)
            : '0',
        eligibleBranchesText: Array.isArray(editingInternship.eligibleBranches)
          ? editingInternship.eligibleBranches.join(', ')
          : '',
        skillsRequiredText: Array.isArray(editingInternship.skillsRequired)
          ? editingInternship.skillsRequired.join(', ')
          : '',
        description: editingInternship.description || '',
        status: editingInternship.status || 'Open',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, editingInternship]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 2) {
      setError('Role title must be at least 2 characters long.');
      return;
    }
    if (form.company.trim().length < 2) {
      setError('Company name must be at least 2 characters long.');
      return;
    }
    if (form.location.trim().length < 2) {
      setError('Location is required.');
      return;
    }
    if (!form.stipendOrCtc.trim()) {
      setError('Stipend or CTC is required.');
      return;
    }
    if (!form.deadline) {
      setError('Application deadline is required.');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Description must be at least 10 characters long.');
      return;
    }

    const cgpaNum = form.minCgpa === '' ? 0 : Number(form.minCgpa);
    if (Number.isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
      setError('Minimum CGPA must be between 0 and 10.');
      return;
    }

    const [year, month, day] = form.deadline.split('-').map(Number);
    const localDeadline = new Date(year, month - 1, day, 23, 59, 59, 999);

    const payload = {
      title: form.title.trim(),
      company: form.company.trim(),
      location: form.location.trim(),
      workMode: form.workMode,
      type: form.type,
      stipendOrCtc: form.stipendOrCtc.trim(),
      duration: form.duration.trim() || '6 months',
      deadline: localDeadline.toISOString(),
      minCgpa: cgpaNum,
      eligibleBranches: form.eligibleBranchesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      skillsRequired: form.skillsRequiredText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      description: form.description.trim(),
      status: form.status,
    };

    setSubmitting(true);
    try {
      const data = isEditing
        ? await updateInternshipRequest(editingInternship._id, payload)
        : await createInternshipRequest(payload);

      if (onSaved) {
        onSaved(data.internship, isEditing);
      }
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to save internship. Please check all fields.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Internship Posting' : 'Add New Internship'}
      subtitle={
        isEditing
          ? `Updating ${editingInternship.title} at ${editingInternship.company}`
          : 'Publish a new campus internship or placement drive'
      }
      maxWidth="max-w-2xl"
    >
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Role Title"
            name="title"
            placeholder="Software Engineer Intern"
            value={form.title}
            onChange={handleChange}
            required
          />
          <Input
            label="Company Name"
            name="company"
            placeholder="Google"
            value={form.company}
            onChange={handleChange}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Location"
            name="location"
            placeholder="Bengaluru"
            value={form.location}
            onChange={handleChange}
            required
          />

          <Select
            label="Work Mode"
            id="workMode"
            name="workMode"
            value={form.workMode}
            onChange={handleChange}
          >
            <option value="On-site">On-site</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Opportunity Type"
            id="type"
            name="type"
            value={form.type}
            onChange={handleChange}
          >
            <option value="Internship">Internship</option>
            <option value="Full-Time Placement">Full-Time Placement</option>
          </Select>

          <Input
            label="Stipend / CTC"
            name="stipendOrCtc"
            placeholder="₹50,000/month"
            value={form.stipendOrCtc}
            onChange={handleChange}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Duration"
            name="duration"
            placeholder="6 months"
            value={form.duration}
            onChange={handleChange}
          />
          <Input
            label="Application Deadline"
            name="deadline"
            type="date"
            value={form.deadline}
            onChange={handleChange}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Minimum CGPA (0 - 10)"
            name="minCgpa"
            type="number"
            step="0.1"
            min="0"
            max="10"
            value={form.minCgpa}
            onChange={handleChange}
          />

          <Select
            label="Status"
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
          </Select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Eligible Branches"
            name="eligibleBranchesText"
            placeholder="CSE, IT, ECE"
            helperText="Comma-separated; leave empty for all branches"
            value={form.eligibleBranchesText}
            onChange={handleChange}
          />
          <Input
            label="Required Skills"
            name="skillsRequiredText"
            placeholder="React, Node.js, MongoDB"
            helperText="Comma-separated"
            value={form.skillsRequiredText}
            onChange={handleChange}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="description"
            className="block text-sm font-medium text-slate-700"
          >
            Job Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe responsibilities, expectations, and selection rounds..."
            className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            required
          />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {submitting
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Create Internship'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default InternshipFormModal;
