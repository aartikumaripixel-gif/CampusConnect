import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Link2 } from 'lucide-react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { applyForInternshipRequest } from '../../api/applicationApi';
import { useAuth } from '../../context/AuthContext';

const ApplyModal = ({ isOpen, onClose, internship, onSuccess }) => {
  const { user } = useAuth();
  const [resumeUrl, setResumeUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setResumeUrl(user?.resumeUrl || '');
      setCoverNote('');
      setError('');
      setSuccessMsg('');
    }
  }, [isOpen, user?.resumeUrl, internship?._id]);

  if (!internship) return null;

  const belowCgpa =
    internship.minCgpa > 0 &&
    user?.cgpa !== null &&
    user?.cgpa !== undefined &&
    user.cgpa < internship.minCgpa;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedUrl = resumeUrl.trim();
    if (!trimmedUrl) {
      setError('Resume URL is required.');
      return;
    }

    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        setError('Resume URL must start with http:// or https://.');
        return;
      }
    } catch {
      setError('Please enter a valid http:// or https:// resume URL.');
      return;
    }

    if (coverNote.trim().length > 1000) {
      setError('Cover note cannot exceed 1000 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await applyForInternshipRequest({
        internshipId: internship._id,
        resumeUrl: trimmedUrl,
        coverNote: coverNote.trim() || undefined,
      });

      setSuccessMsg(data.message || 'Application submitted successfully.');
      if (onSuccess) {
        onSuccess(data.application);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to submit application. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Apply to ${internship.company}`}
      subtitle={`${internship.title} · ${internship.location}`}
    >
      {belowCgpa && (
        <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Eligibility notice: This role requires a minimum CGPA of{' '}
            <strong>{internship.minCgpa}</strong>, while your profile currently
            lists <strong>{user.cgpa}</strong>.
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">{successMsg}</p>
              <p className="mt-1 text-xs text-emerald-700">
                You can track updates anytime in My Applications.
              </p>
            </div>
          </div>
          <Button fullWidth onClick={onClose}>
            Done
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Resume URL"
            name="resumeUrl"
            type="url"
            icon={Link2}
            placeholder="https://drive.google.com/file/..."
            helperText="Provide a publicly viewable link to your latest resume"
            value={resumeUrl}
            onChange={(e) => setResumeUrl(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="cover-note"
                className="block text-sm font-medium text-slate-700"
              >
                Cover Note (Optional)
              </label>
              <span className="text-xs text-slate-400">
                {coverNote.length}/1000
              </span>
            </div>
            <textarea
              id="cover-note"
              rows={4}
              maxLength={1000}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Briefly highlight relevant projects, skills, or availability..."
              className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {submitting ? 'Submitting...' : 'Submit Application'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default ApplyModal;
