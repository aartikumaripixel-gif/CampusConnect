import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';

const FEATURES = [
  {
    icon: Briefcase,
    title: 'Curated Campus Drives',
    description:
      'Browse verified internships and full-time placement opportunities posted directly by your campus placement cell.',
  },
  {
    icon: Search,
    title: 'Smart Filtering & Search',
    description:
      'Quickly filter roles by company, location, work mode, required skills, and CGPA eligibility.',
  },
  {
    icon: ClipboardCheck,
    title: 'Real-Time Status Tracking',
    description:
      'Follow every application from submission through Shortlisted, Interview, and Final Selection.',
  },
  {
    icon: FileCheck2,
    title: 'Unified Student Profile',
    description:
      'Maintain your academic record, skills, and resume link in one place for fast, accurate applications.',
  },
  {
    icon: BarChart3,
    title: 'Placement Cell Insights',
    description:
      'Admins manage drives, review applicant pools, and monitor campus placement metrics in real time.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Security',
    description:
      'Protected JWT authentication keeps student data and administrative workflows strictly separated.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Create Your Student Profile',
    description:
      'Register with your campus details, branch, CGPA, key skills, and resume link.',
  },
  {
    step: '02',
    icon: Search,
    title: 'Explore Open Roles',
    description:
      'Filter verified internships and placement drives that match your skills and eligibility.',
  },
  {
    step: '03',
    icon: CheckCircle2,
    title: 'Apply & Track Progress',
    description:
      'Submit your application in seconds and monitor shortlisting and interview updates live.',
  },
];

const SAMPLE_OPPORTUNITIES = [
  {
    role: 'Frontend Engineering Intern',
    company: 'Stripe',
    location: 'Bengaluru · Hybrid',
    stipend: '₹65,000/month',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
  },
  {
    role: 'Backend Node.js Intern',
    company: 'Razorpay',
    location: 'Bengaluru · On-site',
    stipend: '₹50,000/month',
    skills: ['Node.js', 'Express', 'MongoDB'],
  },
  {
    role: 'Full Stack Developer Intern',
    company: 'Postman',
    location: 'Remote',
    stipend: '₹70,000/month',
    skills: ['JavaScript', 'React', 'GraphQL'],
  },
];

const LandingPage = () => {
  const { isAuthenticated, user } = useAuth();
  const exploreTarget = isAuthenticated
    ? user?.role === 'admin'
      ? '/admin/dashboard'
      : '/student/internships'
    : '/login';

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-blue-50/80 via-white to-white">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
                <Sparkles className="h-3.5 w-3.5" />
                Official Campus Internship &amp; Placement Portal
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Launch your career with{' '}
                <span className="text-blue-600">CampusConnect</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                A unified platform connecting college students and placement cells. Discover verified internships, submit applications effortlessly, and track every hiring milestone in real time.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to={exploreTarget}>
                  <Button size="lg">
                    Explore Internships
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                {!isAuthenticated && (
                  <Link to="/register">
                    <Button variant="secondary" size="lg">
                      Student Registration
                    </Button>
                  </Link>
                )}
              </div>

              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-200 pt-6 sm:max-w-lg">
                <div>
                  <p className="text-2xl font-bold text-slate-900">100%</p>
                  <p className="text-xs font-medium text-slate-500">
                    Verified Campus Drives
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">Real-Time</p>
                  <p className="text-xs font-medium text-slate-500">
                    Application Tracking
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">Role-Based</p>
                  <p className="text-xs font-medium text-slate-500">
                    Student &amp; Admin Portals
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-blue-900/5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                      Live Placement Snapshot
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                      Active Campus Opportunities
                    </h2>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    Open Now
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {SAMPLE_OPPORTUNITIES.map((item) => (
                    <div
                      key={item.role}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition-colors hover:border-blue-200 hover:bg-blue-50/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900">
                            {item.role}
                          </h3>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                            <Building2 className="h-3.5 w-3.5 text-blue-600" />
                            {item.company}
                          </p>
                        </div>
                        <span className="rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
                          {item.stipend}
                        </span>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5" />
                          {item.location}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {item.skills.map((skill) => (
                            <span
                              key={skill}
                              className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features / About Section */}
        <section id="about" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                Why CampusConnect
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Everything needed for campus hiring
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Designed for clarity and speed—eliminating scattered spreadsheets and missed deadlines for both students and placement coordinators.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="border-y border-slate-200 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                Simple Workflow
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                How CampusConnect works
              </h2>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {HOW_IT_WORKS.map(({ step, icon: Icon, title, description }) => (
                <div
                  key={step}
                  className="relative rounded-2xl border border-slate-200 bg-slate-50/70 p-7"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-3xl font-extrabold text-blue-100">
                      {step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-slate-900">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Internships CTA Section */}
        <section id="internships" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 px-6 py-12 text-white shadow-lg sm:px-12 lg:flex lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Ready to explore open campus internships?
                </h2>
                <p className="mt-3 text-sm text-blue-100 sm:text-base">
                  Sign in with your student account to browse live postings, check eligibility criteria, and submit applications directly to hiring teams.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3 lg:mt-0">
                <Link to={exploreTarget}>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="border-white text-blue-700 hover:bg-blue-50"
                  >
                    Explore Internships
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                {!isAuthenticated && (
                  <Link to="/register">
                    <Button
                      variant="outline"
                      size="lg"
                      className="border-blue-200 text-white hover:bg-blue-500/30"
                    >
                      Create Account
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
