import { UPCOMING_WINDOW_DAYS } from './constants.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Convert an ISO date string (stored as UTC midnight for date-only values)
 * into a YYYY-MM-DD value suitable for <input type="date">.
 */
export function toDateInputValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format an ISO deadline consistently using UTC calendar date
 * to prevent timezone off-by-one shifts.
 */
export function formatDeadline(isoString) {
  if (!isoString) return 'No deadline';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Invalid date';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Difference in whole calendar days from local today to the deadline's UTC date.
 * Negative = past due, 0 = due today, positive = days remaining.
 */
export function getDaysUntilDeadline(isoString) {
  if (!isoString) return null;
  const deadline = new Date(isoString);
  if (Number.isNaN(deadline.getTime())) return null;

  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const deadlineUtc = Date.UTC(
    deadline.getUTCFullYear(),
    deadline.getUTCMonth(),
    deadline.getUTCDate()
  );

  return Math.round((deadlineUtc - todayUtc) / MS_PER_DAY);
}

/**
 * Returns deadline urgency state.
 * Only "To Apply" applications are flagged as upcoming or overdue.
 */
export function getDeadlineInfo(isoString, status) {
  if (!isoString) {
    return {
      state: 'none',
      formatted: 'No deadline',
      label: 'No deadline',
      daysUntil: null,
    };
  }

  const formatted = formatDeadline(isoString);
  const daysUntil = getDaysUntilDeadline(isoString);

  if (daysUntil === null) {
    return { state: 'none', formatted, label: formatted, daysUntil: null };
  }

  if (status !== 'To Apply') {
    return { state: 'normal', formatted, label: formatted, daysUntil };
  }

  if (daysUntil < 0) {
    const overdueDays = Math.abs(daysUntil);
    return {
      state: 'overdue',
      formatted,
      label: `Overdue · ${overdueDays}d ago`,
      daysUntil,
    };
  }

  if (daysUntil === 0) {
    return { state: 'upcoming', formatted, label: 'Due today', daysUntil };
  }

  if (daysUntil === 1) {
    return { state: 'upcoming', formatted, label: 'Due tomorrow', daysUntil };
  }

  if (daysUntil <= UPCOMING_WINDOW_DAYS) {
    return {
      state: 'upcoming',
      formatted,
      label: `In ${daysUntil} days`,
      daysUntil,
    };
  }

  return { state: 'normal', formatted, label: formatted, daysUntil };
}
