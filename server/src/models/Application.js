import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'To Apply',
  'Applied',
  'Interview',
  'Accepted',
  'Rejected',
];

export const ALLOWED_APPLICATION_FIELDS = [
  'university',
  'professor',
  'researchArea',
  'country',
  'contactEmail',
  'deadline',
  'status',
  'opportunityLink',
  'notes',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value) {
  if (value === '' || value === null || value === undefined) return true;
  return typeof value === 'string' && EMAIL_REGEX.test(value.trim());
}

export function isValidHttpUrl(value) {
  if (value === '' || value === null || value === undefined) return true;
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const applicationSchema = new mongoose.Schema(
  {
    university: {
      type: String,
      required: [true, 'University is required.'],
      trim: true,
      maxlength: [150, 'University cannot exceed 150 characters.'],
    },
    professor: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Professor name cannot exceed 120 characters.'],
    },
    researchArea: {
      type: String,
      required: [true, 'Research area is required.'],
      trim: true,
      maxlength: [150, 'Research area cannot exceed 150 characters.'],
    },
    country: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Country cannot exceed 100 characters.'],
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      maxlength: [254, 'Contact email cannot exceed 254 characters.'],
      validate: {
        validator: isValidEmail,
        message: 'Please provide a valid email address.',
      },
    },
    deadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      required: [true, 'Status is required.'],
      enum: {
        values: APPLICATION_STATUSES,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`,
      },
      default: 'To Apply',
    },
    opportunityLink: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2048, 'Opportunity link cannot exceed 2048 characters.'],
      validate: {
        validator: isValidHttpUrl,
        message: 'Opportunity link must be a valid http:// or https:// URL.',
      },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters.'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

applicationSchema.index({ status: 1 });
applicationSchema.index({ deadline: 1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
