import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, BookOpen, GraduationCap, Link2, Lock, Mail, User } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';

const RegisterPage = () => {
  const { registerStudent, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rollNumber: '',
    branch: '',
    graduationYear: '',
    cgpa: '',
    skillsText: '',
    resumeUrl: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && user) {
    const dest = user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';
    return <Navigate to={dest} replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Full name must be at least 2 characters long.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (form.cgpa !== '') {
      const cgpaNum = Number(form.cgpa);
      if (Number.isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
        setError('CGPA must be a number between 0 and 10.');
        return;
      }
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      rollNumber: form.rollNumber.trim() || undefined,
      branch: form.branch.trim() || undefined,
      graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
      cgpa: form.cgpa !== '' ? Number(form.cgpa) : undefined,
      skills: form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      resumeUrl: form.resumeUrl.trim() || undefined,
    };

    setSubmitting(true);
    try {
      await registerStudent(payload);
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Registration failed. Please check your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              Student Registration
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Create your CampusConnect account to explore internships and placements
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Full Name"
                name="name"
                icon={User}
                placeholder="Aarav Sharma"
                value={form.name}
                onChange={handleChange}
                required
              />
              <Input
                label="Campus Email"
                name="email"
                type="email"
                icon={Mail}
                placeholder="aarav@campus.edu"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Password"
                name="password"
                type="password"
                icon={Lock}
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={handleChange}
                required
              />
              <Input
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                icon={Lock}
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Academic &amp; Placement Details (Optional — can be updated later)
              </p>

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

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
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

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <Input
                  label="Skills"
                  name="skillsText"
                  placeholder="React, Node.js, Python"
                  helperText="Separate multiple skills with commas"
                  value={form.skillsText}
                  onChange={handleChange}
                />
                <Input
                  label="Resume URL"
                  name="resumeUrl"
                  type="url"
                  icon={Link2}
                  placeholder="https://drive.google.com/..."
                  value={form.resumeUrl}
                  onChange={handleChange}
                />
              </div>
            </div>

            <Button type="submit" fullWidth size="lg" loading={submitting}>
              {submitting ? 'Creating account...' : 'Create Student Account'}
            </Button>
          </form>

          <p className="mt-6 border-t border-slate-200 pt-5 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:text-blue-700"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default RegisterPage;
