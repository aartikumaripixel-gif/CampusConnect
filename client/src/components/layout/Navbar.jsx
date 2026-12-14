import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../common/Button';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const dashboardPath =
    user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';

  const handleSectionLink = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
    } else {
      const target = document.querySelector(hash);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 text-slate-900"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight leading-none">
              Campus<span className="text-blue-600">Connect</span>
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Placement Portal
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-7 md:flex">
          <Link
            to="/"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-blue-600"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => handleSectionLink('#about')}
            className="text-sm font-medium text-slate-600 transition-colors hover:text-blue-600"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('#internships')}
            className="text-sm font-medium text-slate-600 transition-colors hover:text-blue-600"
          >
            Internships
          </button>

          {!isAuthenticated ? (
            <div className="flex items-center gap-3 pl-2">
              <Link
                to="/login"
                className="text-sm font-semibold text-slate-700 transition-colors hover:text-blue-600"
              >
                Login
              </Link>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 transition-colors hover:text-blue-600"
              >
                <ShieldCheck className="h-4 w-4 text-blue-600" />
                Admin
              </Link>
              <Link to="/register">
                <Button size="sm">Register</Button>
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-3 pl-2">
              <Link to={dashboardPath}>
                <Button variant="outline" size="sm">
                  {user?.role === 'admin' ? 'Admin Portal' : 'Student Portal'}
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600"
            >
              Home
            </Link>
            <button
              type="button"
              onClick={() => handleSectionLink('#about')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#internships')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600"
            >
              Internships
            </button>
            <hr className="border-slate-200" />
            {!isAuthenticated ? (
              <div className="flex flex-col gap-2 pt-1">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" fullWidth>
                    Student Login
                  </Button>
                </Link>
                <Link to="/admin/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" fullWidth>
                    Admin Login
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button fullWidth>Register as Student</Button>
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Link to={dashboardPath} onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" fullWidth>
                    Go to Dashboard ({user?.name})
                  </Button>
                </Link>
                <Button variant="danger" fullWidth onClick={handleLogout}>
                  Logout
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
