const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const connectDB = require('../config/db');
const User = require('../models/User');
const Internship = require('../models/Internship');

/**
 * Generates a Date offset by `days` from today so seeded deadlines stay open.
 */
const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const buildSampleInternships = (adminId) => [
  {
    title: 'Frontend Engineering Intern',
    company: 'Stripe',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    type: 'Internship',
    stipendOrCtc: '₹65,000/month',
    duration: '6 months',
    deadline: daysFromNow(25),
    minCgpa: 7.5,
    eligibleBranches: ['CSE', 'IT', 'ECE'],
    skillsRequired: ['React', 'TypeScript', 'Tailwind CSS', 'REST APIs'],
    description:
      'Build accessible, high-performance dashboard interfaces for payment workflows alongside senior frontend engineers.',
    status: 'Open',
    createdBy: adminId,
  },
  {
    title: 'Software Development Engineer Intern',
    company: 'Atlassian',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    type: 'Internship',
    stipendOrCtc: '₹80,000/month',
    duration: '6 months',
    deadline: daysFromNow(30),
    minCgpa: 8.0,
    eligibleBranches: ['CSE', 'IT'],
    skillsRequired: ['Java', 'React', 'Node.js', 'SQL'],
    description:
      'Collaborate on cloud collaboration services, write automated test suites, and ship features to millions of teams.',
    status: 'Open',
    createdBy: adminId,
  },
  {
    title: 'Backend Node.js Intern',
    company: 'Razorpay',
    location: 'Bengaluru',
    workMode: 'On-site',
    type: 'Internship',
    stipendOrCtc: '₹50,000/month',
    duration: '6 months',
    deadline: daysFromNow(20),
    minCgpa: 7.0,
    eligibleBranches: ['CSE', 'IT', 'ECE'],
    skillsRequired: ['Node.js', 'Express', 'MongoDB', 'Redis'],
    description:
      'Design scalable microservices, optimize API latency, and work on payment settlement pipelines.',
    status: 'Open',
    createdBy: adminId,
  },
  {
    title: 'Cloud & DevOps Intern',
    company: 'Freshworks',
    location: 'Chennai',
    workMode: 'Hybrid',
    type: 'Internship',
    stipendOrCtc: '₹40,000/month',
    duration: '6 months',
    deadline: daysFromNow(28),
    minCgpa: 7.0,
    eligibleBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    skillsRequired: ['AWS', 'Docker', 'Linux', 'CI/CD'],
    description:
      'Automate container deployments, monitor cloud infrastructure health, and strengthen observability tooling.',
    status: 'Open',
    createdBy: adminId,
  },
  {
    title: 'Data Science & ML Intern',
    company: 'Flipkart',
    location: 'Bengaluru',
    workMode: 'On-site',
    type: 'Internship',
    stipendOrCtc: '₹60,000/month',
    duration: '6 months',
    deadline: daysFromNow(22),
    minCgpa: 7.8,
    eligibleBranches: ['CSE', 'IT', 'AI & DS'],
    skillsRequired: ['Python', 'PyTorch', 'SQL', 'Pandas'],
    description:
      'Develop demand forecasting and recommendation models using large-scale e-commerce datasets.',
    status: 'Open',
    createdBy: adminId,
  },
  {
    title: 'Full Stack Web Developer Intern',
    company: 'Postman',
    location: 'Remote',
    workMode: 'Remote',
    type: 'Internship',
    stipendOrCtc: '₹70,000/month',
    duration: '6 months',
    deadline: daysFromNow(35),
    minCgpa: 7.5,
    eligibleBranches: ['CSE', 'IT', 'ECE'],
    skillsRequired: ['JavaScript', 'React', 'Node.js', 'GraphQL'],
    description:
      'Work remotely with API platform teams to build collaborative workspace features and developer tools.',
    status: 'Open',
    createdBy: adminId,
  },
  {
    title: 'Product Engineering Intern',
    company: 'Zoho',
    location: 'Chennai',
    workMode: 'On-site',
    type: 'Internship',
    stipendOrCtc: '₹30,000/month',
    duration: '4 months',
    deadline: daysFromNow(18),
    minCgpa: 6.5,
    eligibleBranches: ['CSE', 'IT', 'ECE', 'EEE', 'Mechanical'],
    skillsRequired: ['Java', 'HTML', 'CSS', 'MySQL'],
    description:
      'End-to-end feature development for SaaS productivity suites with mentorship from product leads.',
    status: 'Open',
    createdBy: adminId,
  },
  {
    title: 'Associate Software Engineer',
    company: 'Microsoft',
    location: 'Hyderabad',
    workMode: 'Hybrid',
    type: 'Full-Time Placement',
    stipendOrCtc: '18 LPA',
    duration: 'Full-time',
    deadline: daysFromNow(40),
    minCgpa: 8.0,
    eligibleBranches: ['CSE', 'IT', 'ECE'],
    skillsRequired: ['C#', 'TypeScript', 'Azure', 'Data Structures'],
    description:
      'Join core cloud engineering teams building resilient distributed services and enterprise developer experiences.',
    status: 'Open',
    createdBy: adminId,
  },
  {
    title: 'Cybersecurity Analyst Intern',
    company: 'Palo Alto Networks',
    location: 'Mumbai',
    workMode: 'Hybrid',
    type: 'Internship',
    stipendOrCtc: '₹55,000/month',
    duration: '6 months',
    deadline: daysFromNow(27),
    minCgpa: 7.2,
    eligibleBranches: ['CSE', 'IT', 'Cybersecurity', 'ECE'],
    skillsRequired: ['Python', 'Networking', 'Linux', 'Security Auditing'],
    description:
      'Analyze vulnerability telemetry, automate threat detection rules, and assist in incident response drills.',
    status: 'Open',
    createdBy: adminId,
  },
  {
    title: 'Mobile App Developer Intern (React Native)',
    company: 'Swiggy',
    location: 'Remote',
    workMode: 'Remote',
    type: 'Internship',
    stipendOrCtc: '₹45,000/month',
    duration: '5 months',
    deadline: daysFromNow(15),
    minCgpa: 6.8,
    eligibleBranches: ['CSE', 'IT'],
    skillsRequired: ['React Native', 'JavaScript', 'Redux', 'REST APIs'],
    description:
      'Improve consumer ordering flows, animations, and offline resilience across iOS and Android apps.',
    status: 'Open',
    createdBy: adminId,
  },
  {
    title: 'Graduate Trainee Engineer',
    company: 'Persistent Systems',
    location: 'Pune',
    workMode: 'On-site',
    type: 'Full-Time Placement',
    stipendOrCtc: '7.5 LPA',
    duration: 'Full-time',
    deadline: daysFromNow(32),
    minCgpa: 6.5,
    eligibleBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    skillsRequired: ['Java', 'Spring Boot', 'React', 'PostgreSQL'],
    description:
      'Full-time campus hire track with structured bootcamps on enterprise cloud-native application delivery.',
    status: 'Open',
    createdBy: adminId,
  },
  {
    title: 'QA & Test Automation Intern',
    company: 'BrowserStack',
    location: 'Mumbai',
    workMode: 'Remote',
    type: 'Internship',
    stipendOrCtc: '₹42,000/month',
    duration: '6 months',
    deadline: daysFromNow(24),
    minCgpa: 6.5,
    eligibleBranches: ['CSE', 'IT', 'ECE'],
    skillsRequired: ['Playwright', 'JavaScript', 'Selenium', 'Git'],
    description:
      'Design automated cross-browser test suites and maintain CI regression pipelines for developer cloud tools.',
    status: 'Open',
    createdBy: adminId,
  },
];

const seedDatabase = async () => {
  const adminName = process.env.ADMIN_NAME || 'Placement Admin';
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error(
      'ADMIN_EMAIL and ADMIN_PASSWORD must be defined in server/.env before running the seed script.'
    );
  }

  if (adminPassword.length < 6) {
    throw new Error('ADMIN_PASSWORD must be at least 6 characters long.');
  }

  await connectDB();

  const normalizedAdminEmail = adminEmail.trim().toLowerCase();
  let adminUser = await User.findOne({ email: normalizedAdminEmail });

  if (!adminUser) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    adminUser = await User.create({
      name: adminName.trim(),
      email: normalizedAdminEmail,
      password: hashedPassword,
      role: 'admin',
    });
    console.log(`Admin account created: ${adminUser.email}`);
  } else {
    console.log(`Admin account already exists: ${adminUser.email}`);
  }

  const shouldReset = process.argv.includes('--reset');
  const existingCount = await Internship.countDocuments();

  if (existingCount > 0 && !shouldReset) {
    console.log(
      `Skipped internship seeding (${existingCount} internships already exist). Run with --reset to replace them.`
    );
  } else {
    if (shouldReset) {
      await Internship.deleteMany({});
      console.log('Cleared existing internships (--reset).');
    }

    const sampleInternships = buildSampleInternships(adminUser._id);
    await Internship.insertMany(sampleInternships);
    console.log(`Seeded ${sampleInternships.length} sample internships successfully.`);
  }

  await mongoose.disconnect();
  console.log('Database seed complete.');
};

seedDatabase().catch(async (error) => {
  console.error(`Seed failed: ${error.message}`);
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  process.exit(1);
});
