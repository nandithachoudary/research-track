export const APPLICATION_STATUSES = [
  'To Apply',
  'Applied',
  'Interview',
  'Accepted',
  'Rejected',
];

export const STATUS_FILTER_OPTIONS = ['All', ...APPLICATION_STATUSES];

export const SORT_OPTIONS = [
  { value: 'deadline:asc', label: 'Deadline: Soonest first', sortBy: 'deadline', order: 'asc' },
  { value: 'deadline:desc', label: 'Deadline: Latest first', sortBy: 'deadline', order: 'desc' },
  { value: 'createdAt:desc', label: 'Recently added', sortBy: 'createdAt', order: 'desc' },
  { value: 'university:asc', label: 'University: A–Z', sortBy: 'university', order: 'asc' },
];

export const UPCOMING_WINDOW_DAYS = 7;

export const MAX_LENGTHS = {
  university: 150,
  professor: 120,
  researchArea: 150,
  country: 100,
  contactEmail: 254,
  opportunityLink: 2048,
  notes: 2000,
};

export const STATUS_META = {
  'To Apply': { className: 'status-to-apply' },
  Applied: { className: 'status-applied' },
  Interview: { className: 'status-interview' },
  Accepted: { className: 'status-accepted' },
  Rejected: { className: 'status-rejected' },
};

export const EMPTY_APPLICATION_FORM = {
  university: '',
  professor: '',
  researchArea: '',
  country: '',
  contactEmail: '',
  deadline: '',
  status: 'To Apply',
  opportunityLink: '',
  notes: '',
};
