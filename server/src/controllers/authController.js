const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

/**
 * Strips sensitive fields and returns a clean user object for API responses.
 */
const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  rollNumber: user.rollNumber || '',
  branch: user.branch || '',
  graduationYear: user.graduationYear || null,
  cgpa: user.cgpa ?? null,
  skills: Array.isArray(user.skills) ? user.skills : [],
  resumeUrl: user.resumeUrl || '',
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

/**
 * Validates that a URL uses http or https when provided.
 */
const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Helper to create a controlled HTTP error.
 */
const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Shared credential verification flow for student and admin logins.
 */
const authenticateUser = async (req, res, next, requiredRole = null) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return next(createHttpError('Please provide a valid email address.', 400));
    }

    if (typeof password !== 'string' || password.length === 0) {
      return next(createHttpError('Password is required.', 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return next(createHttpError('Invalid email or password.', 401));
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return next(createHttpError('Invalid email or password.', 401));
    }

    if (requiredRole && user.role !== requiredRole) {
      return next(
        createHttpError(`Access denied. This login requires a ${requiredRole} account.`, 403)
      );
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Register a new student account (public admin registration is forbidden)
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerStudent = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role,
      rollNumber,
      branch,
      graduationYear,
      cgpa,
      skills,
      resumeUrl,
    } = req.body;

    // Explicitly block any attempt to self-register as an admin
    if (role !== undefined && role !== 'student') {
      return next(
        createHttpError('Public registration is restricted to student accounts only.', 403)
      );
    }

    if (typeof name !== 'string' || name.trim().length < 2) {
      return next(createHttpError('Full name must be at least 2 characters long.', 400));
    }

    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return next(createHttpError('Please provide a valid email address.', 400));
    }

    if (typeof password !== 'string' || password.length < 6) {
      return next(createHttpError('Password must be at least 6 characters long.', 400));
    }

    if (resumeUrl !== undefined && resumeUrl !== '' && !isValidHttpUrl(resumeUrl)) {
      return next(createHttpError('Resume URL must be a valid http or https link.', 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return next(createHttpError('An account with this email already exists.', 409));
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const parsedSkills = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : [];

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'student',
      rollNumber: typeof rollNumber === 'string' ? rollNumber.trim() : undefined,
      branch: typeof branch === 'string' ? branch.trim() : undefined,
      graduationYear: graduationYear !== undefined ? Number(graduationYear) : undefined,
      cgpa: cgpa !== undefined ? Number(cgpa) : undefined,
      skills: parsedSkills,
      resumeUrl: typeof resumeUrl === 'string' ? resumeUrl.trim() : undefined,
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Student registered successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Login for both students and admins
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = (req, res, next) => authenticateUser(req, res, next);

/**
 * @desc    Dedicated admin login (rejects student accounts)
 * @route   POST /api/auth/admin/login
 * @access  Public
 */
const loginAdmin = (req, res, next) => authenticateUser(req, res, next, 'admin');

/**
 * @desc    Get currently authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      user: sanitizeUser(req.user),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Update authenticated student's profile details
 * @route   PUT /api/auth/profile
 * @access  Private (Student only)
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, rollNumber, branch, graduationYear, cgpa, skills, resumeUrl } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2) {
        return next(createHttpError('Full name must be at least 2 characters long.', 400));
      }
      updates.name = name.trim();
    }

    if (rollNumber !== undefined) {
      updates.rollNumber = String(rollNumber).trim();
    }

    if (branch !== undefined) {
      updates.branch = String(branch).trim();
    }

    if (graduationYear !== undefined && graduationYear !== null && graduationYear !== '') {
      const yearNum = Number(graduationYear);
      if (!Number.isInteger(yearNum) || yearNum < 2000 || yearNum > 2100) {
        return next(createHttpError('Graduation year must be a valid year (2000-2100).', 400));
      }
      updates.graduationYear = yearNum;
    }

    if (cgpa !== undefined && cgpa !== null && cgpa !== '') {
      const cgpaNum = Number(cgpa);
      if (Number.isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
        return next(createHttpError('CGPA must be a number between 0 and 10.', 400));
      }
      updates.cgpa = cgpaNum;
    }

    if (skills !== undefined) {
      if (!Array.isArray(skills)) {
        return next(createHttpError('Skills must be provided as an array of strings.', 400));
      }
      updates.skills = skills.map((s) => String(s).trim()).filter(Boolean);
    }

    if (resumeUrl !== undefined) {
      const trimmedUrl = String(resumeUrl).trim();
      if (trimmedUrl !== '' && !isValidHttpUrl(trimmedUrl)) {
        return next(createHttpError('Resume URL must be a valid http or https link.', 400));
      }
      updates.resumeUrl = trimmedUrl;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    ).select('-password');

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: sanitizeUser(updatedUser),
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  registerStudent,
  loginUser,
  loginAdmin,
  getMe,
  updateProfile,
};
