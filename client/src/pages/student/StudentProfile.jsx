import { useState } from 'react';
import { AlertCircle, BookOpen, CheckCircle2, Link2, User } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';

const StudentProfile = () => {
  const { user, updateProfile } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    rollNumber: user?.rollNumber || '',
    branch: user?.branch || '',
    graduationYear: user?.graduationYear || '',
    cgpa: user?.cgpa ?? '',
    skillsText: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
    resumeUrl: user?.resumeUrl || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.name.trim().length < 2) {
      setError('Full name must be at least 2 characters long.');
      return;
    }

    if (form.cgpa !== '') {
      const cgpaNum = Number(form.cgpa);
      if (Number.isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
        setError('CGPA must be a number between 0 and 10.');
        return;
      }
    }

    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        rollNumber: form.rollNumber.trim(),
        branch: form.branch.trim(),
        graduationYear: form.graduationYear ? Number(form.graduationYear) : '',
        cgpa: form.cgpa !== '' ? Number(form.cgpa) : '',
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        resumeUrl: form.resumeUrl.trim(),
      });
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to update profile. Please verify your inputs.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="My Profile"
      subtitle="Keep your academic credentials, skills, and default resume link up to date"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Full Name"
              name="name"
              icon={User}
              value={form.name}
              onChange={handleChange}
              required
            />
            <Input
              label="Email Address"
              name="email"
              value={user?.email || ''}
              disabled
              helperText="Campus email cannot be changed"
              className="bg-slate-50 text-slate-500"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Roll Number"
              name="rollNumber"
              placeholder="CS2027-042"
              value={form.rollNumber}
              onChange={handleChange}
            />
            <Input
              label="Branch / Department"
              name="branch"
              icon={BookOpen}
              placeholder="CSE, IT, ECE..."
              value={form.branch}
              onChange={handleChange}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Graduation Year"
              name="graduationYear"
              type="number"
              placeholder="2027"
              value={form.graduationYear}
              onChange={handleChange}
            />
            <Input
              label="CGPA (0 - 10)"
              name="cgpa"
              type="number"
              step="0.01"
              min="0"
              max="10"
              placeholder="8.5"
              value={form.cgpa}
              onChange={handleChange}
            />
          </div>

          <Input
            label="Skills"
            name="skillsText"
            placeholder="React, Node.js, MongoDB, Python"
            helperText="Separate multiple skills with commas"
            value={form.skillsText}
            onChange={handleChange}
          />

          <Input
            label="Default Resume URL"
            name="resumeUrl"
            type="url"
            icon={Link2}
            placeholder="https://drive.google.com/..."
            value={form.resumeUrl}
            onChange={handleChange}
          />

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <Button type="submit" loading={saving}>
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default StudentProfile;
