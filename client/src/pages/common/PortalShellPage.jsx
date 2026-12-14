import { CheckCircle2, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';

/**
 * Minimal Step 4 protected route shell used to verify JWT authentication,
 * role-based routing, and logout before building full dashboards in Steps 5 & 6.
 */
const PortalShellPage = ({ portalType }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const isAdminPortal = portalType === 'admin';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center px-4 py-12 sm:px-6">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                {isAdminPortal ? (
                  <ShieldCheck className="h-6 w-6" />
                ) : (
                  <UserCheck className="h-6 w-6" />
                )}
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Authenticated Session Active
                </span>
                <h1 className="mt-1 text-2xl font-bold text-slate-900">
                  {isAdminPortal ? 'Admin Portal' : 'Student Portal'}
                </h1>
              </div>
            </div>

            <Button variant="secondary" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Signed In As
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {user?.name}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Email
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {user?.email}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Role
              </p>
              <p className="mt-1 text-sm font-semibold capitalize text-blue-600">
                {user?.role}
              </p>
            </div>
          </div>

          <p className="mt-6 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-blue-900">
            Authentication, JWT verification, and role-based route protection are active. Full{' '}
            {isAdminPortal ? 'Admin Management' : 'Student Internship & Application'}{' '}
            dashboard modules will be added in the next step.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PortalShellPage;
