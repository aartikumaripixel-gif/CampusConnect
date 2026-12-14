const mongoose = require('mongoose');
const Internship = require('../models/Internship');
const Application = require('../models/Application');

const ALLOWED_WORK_MODES = ['Remote', 'On-site', 'Hybrid'];
const ALLOWED_TYPES = ['Internship', 'Full-Time Placement'];
const ALLOWED_STATUSES = ['Open', 'Closed'];

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Escapes special regex characters so user search queries cannot break RegExp.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Normalizes array or comma-separated string inputs into a clean array of trimmed strings.
 */
const parseStringList = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

/**
 * @desc    List internships (open by default; supports search & filters)
 * @route   GET /api/internships
 * @access  Private (Student & Admin)
 */
const getInternships = async (req, res, next) => {
  try {
    const { search, company, title, location, skill, skills, workMode, type, status } = req.query;
    const filter = {};

    // Students can only view Open internships; Admins can optionally view Closed or all
    if (status !== undefined && status !== '') {
      if (status !== 'all' && !ALLOWED_STATUSES.includes(status)) {
        return next(createHttpError('Invalid status filter. Use Open, Closed, or all.', 400));
      }
      if (req.user.role !== 'admin' && status !== 'Open') {
        return next(createHttpError('Only admins can view closed or archived internships.', 403));
      }
      if (status !== 'all') {
        filter.status = status;
      }
    } else {
      filter.status = 'Open';
    }

    if (workMode) {
      if (!ALLOWED_WORK_MODES.includes(workMode)) {
        return next(createHttpError('Invalid workMode filter.', 400));
      }
      filter.workMode = workMode;
    }

    if (type) {
      if (!ALLOWED_TYPES.includes(type)) {
        return next(createHttpError('Invalid type filter.', 400));
      }
      filter.type = type;
    }

    if (company && typeof company === 'string') {
      filter.company = { $regex: escapeRegex(company.trim()), $options: 'i' };
    }

    if (title && typeof title === 'string') {
      filter.title = { $regex: escapeRegex(title.trim()), $options: 'i' };
    }

    if (location && typeof location === 'string') {
      filter.location = { $regex: escapeRegex(location.trim()), $options: 'i' };
    }

    const skillTerms = parseStringList(skills || skill);
    if (skillTerms.length > 0) {
      filter.skillsRequired = {
        $in: skillTerms.map((term) => new RegExp(escapeRegex(term), 'i')),
      };
    }

    if (search && typeof search === 'string' && search.trim()) {
      const searchRegex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: searchRegex },
        { company: searchRegex },
        { location: searchRegex },
        { skillsRequired: searchRegex },
      ];
    }

    const internships = await Internship.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: internships.length,
      internships,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Get single internship details by ID
 * @route   GET /api/internships/:id
 * @access  Private (Student & Admin)
 */
const getInternshipById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(createHttpError('Invalid internship ID format.', 400));
    }

    const internship = await Internship.findById(req.params.id).populate(
      'createdBy',
      'name email'
    );

    if (!internship) {
      return next(createHttpError('Internship not found.', 404));
    }

    return res.status(200).json({
      success: true,
      internship,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * Validates fields for creating or updating an internship.
 */
const validateInternshipPayload = (body, isUpdate = false) => {
  const data = {};

  if (!isUpdate || body.title !== undefined) {
    if (typeof body.title !== 'string' || body.title.trim().length < 2) {
      throw createHttpError('Role title must be at least 2 characters long.', 400);
    }
    data.title = body.title.trim();
  }

  if (!isUpdate || body.company !== undefined) {
    if (typeof body.company !== 'string' || body.company.trim().length < 2) {
      throw createHttpError('Company name must be at least 2 characters long.', 400);
    }
    data.company = body.company.trim();
  }

  if (!isUpdate || body.location !== undefined) {
    if (typeof body.location !== 'string' || body.location.trim().length < 2) {
      throw createHttpError('Location is required.', 400);
    }
    data.location = body.location.trim();
  }

  if (body.workMode !== undefined) {
    if (!ALLOWED_WORK_MODES.includes(body.workMode)) {
      throw createHttpError(`Work mode must be one of: ${ALLOWED_WORK_MODES.join(', ')}.`, 400);
    }
    data.workMode = body.workMode;
  }

  if (body.type !== undefined) {
    if (!ALLOWED_TYPES.includes(body.type)) {
      throw createHttpError(`Type must be one of: ${ALLOWED_TYPES.join(', ')}.`, 400);
    }
    data.type = body.type;
  }

  if (!isUpdate || body.stipendOrCtc !== undefined) {
    if (typeof body.stipendOrCtc !== 'string' || !body.stipendOrCtc.trim()) {
      throw createHttpError('Stipend or CTC details are required.', 400);
    }
    data.stipendOrCtc = body.stipendOrCtc.trim();
  }

  if (body.duration !== undefined) {
    data.duration = String(body.duration).trim();
  }

  if (!isUpdate || body.deadline !== undefined) {
    const parsedDeadline = new Date(body.deadline);
    if (!body.deadline || Number.isNaN(parsedDeadline.getTime())) {
      throw createHttpError('Please provide a valid application deadline date.', 400);
    }
    data.deadline = parsedDeadline;
  }

  if (body.minCgpa !== undefined) {
    const cgpaNum = Number(body.minCgpa);
    if (Number.isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
      throw createHttpError('Minimum CGPA must be a number between 0 and 10.', 400);
    }
    data.minCgpa = cgpaNum;
  }

  if (body.eligibleBranches !== undefined) {
    data.eligibleBranches = parseStringList(body.eligibleBranches);
  }

  if (body.skillsRequired !== undefined) {
    data.skillsRequired = parseStringList(body.skillsRequired);
  }

  if (!isUpdate || body.description !== undefined) {
    if (typeof body.description !== 'string' || body.description.trim().length < 10) {
      throw createHttpError('Job description must be at least 10 characters long.', 400);
    }
    data.description = body.description.trim();
  }

  if (body.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(body.status)) {
      throw createHttpError(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`, 400);
    }
    data.status = body.status;
  }

  return data;
};

/**
 * @desc    Create a new internship/placement posting
 * @route   POST /api/internships
 * @access  Private (Admin only)
 */
const createInternship = async (req, res, next) => {
  try {
    const payload = validateInternshipPayload(req.body, false);
    const internship = await Internship.create({
      ...payload,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Internship created successfully.',
      internship,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Update an existing internship posting
 * @route   PUT /api/internships/:id
 * @access  Private (Admin only)
 */
const updateInternship = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(createHttpError('Invalid internship ID format.', 400));
    }

    const updates = validateInternshipPayload(req.body, true);

    if (Object.keys(updates).length === 0) {
      return next(createHttpError('No valid fields provided for update.', 400));
    }

    const internship = await Internship.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    ).populate('createdBy', 'name email');

    if (!internship) {
      return next(createHttpError('Internship not found.', 404));
    }

    return res.status(200).json({
      success: true,
      message: 'Internship updated successfully.',
      internship,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * @desc    Delete an internship and clean up its associated applications
 * @route   DELETE /api/internships/:id
 * @access  Private (Admin only)
 */
const deleteInternship = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(createHttpError('Invalid internship ID format.', 400));
    }

    const internship = await Internship.findByIdAndDelete(req.params.id);

    if (!internship) {
      return next(createHttpError('Internship not found.', 404));
    }

    await Application.deleteMany({ internship: internship._id });

    return res.status(200).json({
      success: true,
      message: 'Internship deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getInternships,
  getInternshipById,
  createInternship,
  updateInternship,
  deleteInternship,
};
