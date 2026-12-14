const mongoose = require('mongoose');

/**
 * Application schema linking a Student to an Internship/Placement posting.
 */
const applicationSchema = new mongoose.Schema(
  {
    internship: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Internship',
      required: [true, 'Internship reference is required'],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
    },
    resumeUrl: {
      type: String,
      required: [true, 'Resume link is required'],
      trim: true,
    },
    coverNote: {
      type: String,
      trim: true,
      maxlength: [1000, 'Cover note cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'],
      default: 'Applied',
    },
    adminRemarks: {
      type: String,
      trim: true,
      maxlength: [500, 'Admin remarks cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent a student from submitting multiple applications for the same internship
applicationSchema.index({ internship: 1, student: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
