import { AlertCircle, Calendar, Clock } from 'lucide-react';
import { getDeadlineInfo } from '../utils/dateUtils.js';

export default function DeadlineBadge({ deadline, status }) {
  const info = getDeadlineInfo(deadline, status);

  if (info.state === 'none') {
    return <span className="deadline-muted">No deadline</span>;
  }

  if (info.state === 'overdue') {
    return (
      <div className="deadline-cell">
        <span className="deadline-pill deadline-overdue">
          <AlertCircle size={13} aria-hidden="true" />
          {info.label}
        </span>
        <span className="deadline-sub">{info.formatted}</span>
      </div>
    );
  }

  if (info.state === 'upcoming') {
    return (
      <div className="deadline-cell">
        <span className="deadline-pill deadline-upcoming">
          <Clock size={13} aria-hidden="true" />
          {info.label}
        </span>
        <span className="deadline-sub">{info.formatted}</span>
      </div>
    );
  }

  return (
    <span className="deadline-normal">
      <Calendar size={14} aria-hidden="true" />
      {info.formatted}
    </span>
  );
}
