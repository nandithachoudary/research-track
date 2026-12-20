import { APPLICATION_STATUSES, MAX_LENGTHS } from './constants.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isSafeHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateApplicationForm(values) {
  const errors = {};

  const university = (values.university || '').trim();
  if (!university) {
    errors.university = 'University is required.';
  } else if (university.length > MAX_LENGTHS.university) {
    errors.university = `University cannot exceed ${MAX_LENGTHS.university} characters.`;
  }

  const professor = (values.professor || '').trim();
  if (professor.length > MAX_LENGTHS.professor) {
    errors.professor = `Professor name cannot exceed ${MAX_LENGTHS.professor} characters.`;
  }

  const researchArea = (values.researchArea || '').trim();
  if (!researchArea) {
    errors.researchArea = 'Research area is required.';
  } else if (researchArea.length > MAX_LENGTHS.researchArea) {
    errors.researchArea = `Research area cannot exceed ${MAX_LENGTHS.researchArea} characters.`;
  }

  const country = (values.country || '').trim();
  if (country.length > MAX_LENGTHS.country) {
    errors.country = `Country cannot exceed ${MAX_LENGTHS.country} characters.`;
  }

  const contactEmail = (values.contactEmail || '').trim();
  if (contactEmail) {
    if (contactEmail.length > MAX_LENGTHS.contactEmail) {
      errors.contactEmail = `Contact email cannot exceed ${MAX_LENGTHS.contactEmail} characters.`;
    } else if (!EMAIL_REGEX.test(contactEmail)) {
      errors.contactEmail = 'Enter a valid email address.';
    }
  }

  const deadline = (values.deadline || '').trim();
  if (deadline) {
    const match = DATE_ONLY_REGEX.exec(deadline);
    if (!match) {
      errors.deadline = 'Enter a valid date.';
    } else {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      const utcDate = new Date(Date.UTC(year, month - 1, day));
      if (
        utcDate.getUTCFullYear() !== year ||
        utcDate.getUTCMonth() !== month - 1 ||
        utcDate.getUTCDate() !== day
      ) {
        errors.deadline = 'Enter a valid calendar date.';
      }
    }
  }

  if (!APPLICATION_STATUSES.includes(values.status)) {
    errors.status = 'Select a valid application status.';
  }

  const opportunityLink = (values.opportunityLink || '').trim();
  if (opportunityLink) {
    if (opportunityLink.length > MAX_LENGTHS.opportunityLink) {
      errors.opportunityLink = `Link cannot exceed ${MAX_LENGTHS.opportunityLink} characters.`;
    } else if (!isSafeHttpUrl(opportunityLink)) {
      errors.opportunityLink = 'Enter a valid URL starting with http:// or https://';
    }
  }

  const notes = values.notes || '';
  if (notes.length > MAX_LENGTHS.notes) {
    errors.notes = `Notes cannot exceed ${MAX_LENGTHS.notes} characters.`;
  }

  return errors;
}
