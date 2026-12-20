import mongoose from 'mongoose';
import Application, {
  ALLOWED_APPLICATION_FIELDS,
  APPLICATION_STATUSES,
} from '../models/Application.js';
import { HttpError } from '../middleware/errorHandler.js';

const STRING_FIELDS = [
  'university',
  'professor',
  'researchArea',
  'country',
  'contactEmail',
  'status',
  'opportunityLink',
  'notes',
];

const OPTIONAL_STRING_FIELDS = new Set([
  'professor',
  'country',
  'contactEmail',
  'opportunityLink',
  'notes',
]);

const ALLOWED_SORT_FIELDS = new Set(['deadline', 'createdAt', 'updatedAt', 'university']);
const ALLOWED_SORT_ORDERS = new Set(['asc', 'desc']);
const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Parse a deadline input into a Date (UTC midnight for YYYY-MM-DD strings) or null.
 * Rejects impossible calendar dates like 2026-02-30.
 */
export function parseDeadline(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value !== 'string' && !(value instanceof Date)) {
    throw new HttpError(400, 'Deadline must be a valid date string or null.');
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;

    const dateOnlyMatch = DATE_ONLY_REGEX.exec(trimmed);
    if (dateOnlyMatch) {
      const year = Number(dateOnlyMatch[1]);
      const month = Number(dateOnlyMatch[2]);
      const day = Number(dateOnlyMatch[3]);
      const utcDate = new Date(Date.UTC(year, month - 1, day));

      if (
        utcDate.getUTCFullYear() !== year ||
        utcDate.getUTCMonth() !== month - 1 ||
        utcDate.getUTCDate() !== day
      ) {
        throw new HttpError(400, 'Deadline is not a valid calendar date.');
      }

      return utcDate;
    }

    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      throw new HttpError(400, 'Deadline must be a valid date.');
    }
    return parsed;
  }

  if (Number.isNaN(value.getTime())) {
    throw new HttpError(400, 'Deadline must be a valid date.');
  }
  return value;
}

/**
 * Whitelist and type-check incoming request fields before passing them to Mongoose.
 */
export function sanitizeApplicationPayload(body, { isUpdate = false } = {}) {
  if (!isPlainObject(body)) {
    throw new HttpError(400, 'Request body must be a JSON object.');
  }

  const sanitized = {};
  const details = [];

  for (const field of ALLOWED_APPLICATION_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) {
      continue;
    }

    const rawValue = body[field];

    if (field === 'deadline') {
      try {
        sanitized.deadline = parseDeadline(rawValue);
      } catch (err) {
        details.push({ field: 'deadline', message: err.message });
      }
      continue;
    }

    if (STRING_FIELDS.includes(field)) {
      if (rawValue === null || rawValue === undefined) {
        if (OPTIONAL_STRING_FIELDS.has(field)) {
          sanitized[field] = '';
        } else {
          sanitized[field] = '';
        }
        continue;
      }

      if (typeof rawValue !== 'string') {
        details.push({
          field,
          message: `${field} must be a string.`,
        });
        continue;
      }

      sanitized[field] = rawValue.trim();
    }
  }

  if (details.length > 0) {
    throw new HttpError(400, details[0].message, details);
  }

  if (isUpdate && Object.keys(sanitized).length === 0) {
    throw new HttpError(400, 'No valid fields provided for update.');
  }

  return sanitized;
}

function validateObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, 'Invalid application ID format.');
  }
}

function sortByDeadlineWithNullsLast(items, order) {
  const direction = order === 'desc' ? -1 : 1;

  return [...items].sort((a, b) => {
    const aHasDeadline = a.deadline !== null && a.deadline !== undefined;
    const bHasDeadline = b.deadline !== null && b.deadline !== undefined;

    if (!aHasDeadline && !bHasDeadline) return 0;
    if (!aHasDeadline) return 1;
    if (!bHasDeadline) return -1;

    const diff = new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    return diff * direction;
  });
}

export async function getApplications(req, res) {
  const { search = '', status = '', sortBy = 'deadline', order = 'asc' } = req.query;

  if (typeof sortBy !== 'string' || !ALLOWED_SORT_FIELDS.has(sortBy)) {
    throw new HttpError(
      400,
      `Invalid sortBy parameter. Allowed values: ${[...ALLOWED_SORT_FIELDS].join(', ')}.`
    );
  }

  if (typeof order !== 'string' || !ALLOWED_SORT_ORDERS.has(order)) {
    throw new HttpError(400, 'Invalid order parameter. Allowed values: asc, desc.');
  }

  const filter = {};

  if (status && status !== 'All') {
    if (typeof status !== 'string' || !APPLICATION_STATUSES.includes(status)) {
      throw new HttpError(
        400,
        `Invalid status filter. Allowed values: All, ${APPLICATION_STATUSES.join(', ')}.`
      );
    }
    filter.status = status;
  }

  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { university: pattern },
      { professor: pattern },
      { researchArea: pattern },
    ];
  }

  const sortDirection = order === 'desc' ? -1 : 1;
  const sortSpec = { [sortBy]: sortDirection, createdAt: -1 };

  const results = await Application.find(filter).sort(sortSpec).lean();
  const data =
    sortBy === 'deadline' ? sortByDeadlineWithNullsLast(results, order) : results;

  return res.status(200).json({
    data,
    count: data.length,
  });
}

export async function getApplicationById(req, res) {
  const { id } = req.params;
  validateObjectId(id);

  const application = await Application.findById(id).lean();
  if (!application) {
    throw new HttpError(404, 'Application not found.');
  }

  return res.status(200).json({
    data: application,
  });
}

export async function createApplication(req, res) {
  const payload = sanitizeApplicationPayload(req.body, { isUpdate: false });
  const created = await Application.create(payload);

  return res.status(201).json({
    data: created,
    message: 'Application created successfully.',
  });
}

export async function updateApplication(req, res) {
  const { id } = req.params;
  validateObjectId(id);

  const updates = sanitizeApplicationPayload(req.body, { isUpdate: true });

  const updated = await Application.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new HttpError(404, 'Application not found.');
  }

  return res.status(200).json({
    data: updated,
    message: 'Application updated successfully.',
  });
}

export async function deleteApplication(req, res) {
  const { id } = req.params;
  validateObjectId(id);

  const deleted = await Application.findByIdAndDelete(id);
  if (!deleted) {
    throw new HttpError(404, 'Application not found.');
  }

  return res.status(200).json({
    data: { id: deleted._id },
    message: 'Application deleted successfully.',
  });
}
