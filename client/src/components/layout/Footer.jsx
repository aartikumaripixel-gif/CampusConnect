import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <Link to="/" className="flex items-center gap-2.5 text-slate-900">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold tracking-tight">
                Campus<span className="text-blue-600">Connect</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-slate-600">
              Bridging talented students and campus placement cells with transparent internship drives and real-time application tracking.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900">
              Portal Links
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-blue-600">
                  Home
                </Link>
              </li>
              <li>
                <a href="/#about" className="hover:text-blue-600">
                  About CampusConnect
                </a>
              </li>
              <li>
                <a href="/#internships" className="hover:text-blue-600">
                  Featured Internships
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-blue-600">
                  How It Works
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900">
              Access Portals
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/register" className="hover:text-blue-600">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-blue-600">
                  Student Login
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-blue-600">
                  Placement Cell Admin Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} CampusConnect. All rights reserved.</p>
          <p>Student Internship &amp; Placement Management Portal</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
