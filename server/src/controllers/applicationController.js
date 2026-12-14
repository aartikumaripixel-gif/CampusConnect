const mongoose = require('mongoose');
const Application = require('../models/Application');
const Internship = require('../models/Internship');
const User = require('../models/User');

const ALLOWED_APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
];

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * @desc    Student applies for an open internship
 * @route   POST /api/applications
 * @access  Private (Student only)
 */
const applyForInternship = async (req, res, next) => {
  try {
    const internshipId = req.body.internshipId || req.body.internship;
    const rawResumeUrl = req.body.resumeUrl || req.user.resumeUrl;
    const coverNote = typeof req.body.coverNote === 'string' ? req.body.coverNote.trim() : '';

    if (!internshipId || !mongoose.Types.ObjectId.isValid(internshipId)) {
      return next(createHttpError('A valid internship ID is required.', 400));
    }

    if (typeof rawResumeUrl !== 'string' || !rawResumeUrl.trim() || !isValidHttpUrl(rawResumeUrl.trim())) {
      return next(
        createHttpError('A valid http or https resume URL is required to apply.', 400)
      );
    }

    if (coverNote.length > 1000) {
      return next(createHttpError('Cover note cannot exceed 1000 characters.', 400));
    }

    const internship = await Internship.findById(internshipId);
    if (!internship) {
      return next(createHttpError('Internship not found.', 404));
    }

    if (internship.status !== 'Open') {
      return next(createHttpError('Applications are closed for this internship.', 400));
    }

    if (new Date(internship.deadline) < new Date()) {
      return next(createHttpError('The application deadline for this internship has passed.', 400));
    }

    // Check minimum CGPA eligibility when the student has recorded a CGPA
    if (
      internship.minCgpa > 0 &&
      req.user.cgpa !== undefined &&
      req.user.cgpa !== null &&
      req.user.cgpa < internship.minCgpa
    ) {
      return next(
        createHttpError(
          `Your CGPA (${req.user.cgpa}) is below the minimum requirement (${internship.minCgpa}).`,
          400
        )
      );
    }

    const existingApplication = await Application.findOne({
      internship: internship._id,
      student: req.user._id,
    });

    if (existingApplication) {
      return next(createHttpError('You have already applied for this internship.', 409));
    }

    const application = await Application.create({
      internship: internship._id,
      student: req.user._id,
      resumeUrl: rawResumeUrl.trim(),
      coverNote: coverNote || undefined,
      status: 'Applied',
    });

    const populatedApplication = await Application.findById(application._id).populate(
      'internship',
      'title company location workMode type stipendOrCtc deadline status'
    );

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      application: populatedApplication,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Get all applications submitted by the logged-in student
 * @route   GET /api/applications/my
 * @access  Private (Student only)
 */
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate(
        'internship',
        'title company location workMode type stipendOrCtc duration deadline status'
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Get placement & application statistics for the admin dashboard
 * @route   GET /api/applications/admin/stats
 * @access  Private (Admin only)
 */
const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalInternships,
      openInternships,
      closedInternships,
      totalApplications,
      totalStudents,
      groupedStatuses,
      recentApplications,
    ] = await Promise.all([
      Internship.countDocuments(),
      Internship.countDocuments({ status: 'Open' }),
      Internship.countDocuments({ status: 'Closed' }),
      Application.countDocuments(),
      User.countDocuments({ role: 'student' }),
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.find()
        .populate('student', 'name email branch cgpa')
        .populate('internship', 'title company')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const statusBreakdown = ALLOWED_APPLICATION_STATUSES.reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, {});

    for (const item of groupedStatuses) {
      if (item._id in statusBreakdown) {
        statusBreakdown[item._id] = item.count;
      }
    }

    return res.status(200).json({
      success: true,
      stats: {
        totalInternships,
        openInternships,
        closedInternships,
        totalApplications,
        totalStudents,
        statusBreakdown,
        recentApplications,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Get all applicants for a specific internship
 * @route   GET /api/applications/internship/:internshipId
 * @access  Private (Admin only)
 */
const getInternshipApplicants = async (req, res, next) => {
  try {
    const { internshipId } = req.params;
    const { status } = req.query;

    if (!mongoose.Types.ObjectId.isValid(internshipId)) {
      return next(createHttpError('Invalid internship ID format.', 400));
    }

    const internship = await Internship.findById(internshipId).select('title company status');
    if (!internship) {
      return next(createHttpError('Internship not found.', 404));
    }

    const filter = { internship: internshipId };
    if (status !== undefined && status !== '') {
      if (!ALLOWED_APPLICATION_STATUSES.includes(status)) {
        return next(
          createHttpError(
            `Invalid status filter. Allowed: ${ALLOWED_APPLICATION_STATUSES.join(', ')}.`,
            400
          )
        );
      }
      filter.status = status;
    }

    const applications = await Application.find(filter)
      .populate(
        'student',
        'name email rollNumber branch graduationYear cgpa skills resumeUrl'
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      internship,
      count: applications.length,
      applications,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Update an application's status and optional admin remarks
 * @route   PATCH /api/applications/:id/status
 * @access  Private (Admin only)
 */
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, adminRemarks } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createHttpError('Invalid application ID format.', 400));
    }

    if (!status || !ALLOWED_APPLICATION_STATUSES.includes(status)) {
      return next(
        createHttpError(
          `Status must be one of: ${ALLOWED_APPLICATION_STATUSES.join(', ')}.`,
          400
        )
      );
    }

    const updates = { status };
    if (adminRemarks !== undefined) {
      const trimmedRemarks = String(adminRemarks).trim();
      if (trimmedRemarks.length > 500) {
        return next(createHttpError('Admin remarks cannot exceed 500 characters.', 400));
      }
      updates.adminRemarks = trimmedRemarks;
    }

    const application = await Application.findByIdAndUpdate(
      id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    )
      .populate('student', 'name email rollNumber branch cgpa')
      .populate('internship', 'title company');

    if (!application) {
      return next(createHttpError('Application not found.', 404));
    }

    return res.status(200).json({
      success: true,
      message: 'Application status updated successfully.',
      application,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  applyForInternship,
  getMyApplications,
  getAdminStats,
  getInternshipApplicants,
  updateApplicationStatus,
};
