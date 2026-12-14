const mongoose = require('mongoose');

/**
 * Internship / Placement opportunity schema managed by Admins and viewed by Students.
 */
const internshipSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    workMode: {
      type: String,
      enum: ['Remote', 'On-site', 'Hybrid'],
      default: 'On-site',
    },
    type: {
      type: String,
      enum: ['Internship', 'Full-Time Placement'],
      default: 'Internship',
    },
    stipendOrCtc: {
      type: String,
      required: [true, 'Stipend or CTC details are required'],
      trim: true,
    },
    duration: {
      type: String,
      trim: true,
      default: '6 months',
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    minCgpa: {
      type: Number,
      min: [0, 'Minimum CGPA cannot be negative'],
      max: [10, 'Minimum CGPA cannot exceed 10'],
      default: 0,
    },
    eligibleBranches: {
      type: [String],
      default: [],
    },
    skillsRequired: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Open', 'Closed'],
      default: 'Open',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Internship', internshipSchema);
