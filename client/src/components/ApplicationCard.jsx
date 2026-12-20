import { ExternalLink, Globe, Mail, Pencil, Trash2, User } from 'lucide-react';
import { APPLICATION_STATUSES, STATUS_META } from '../utils/constants.js';
import { isSafeHttpUrl } from '../utils/validation.js';
import DeadlineBadge from './DeadlineBadge.jsx';

export default function ApplicationCard({
  application,
  onEdit,
  onDelete,
  onStatusChange,
  isUpdating,
}) {
  const safeLink = isSafeHttpUrl(application.opportunityLink);
  const statusClass = STATUS_META[application.status]?.className || 'status-to-apply';

  return (
    <article className="app-card">
      <div className="app-card-header">
        <div className="app-card-heading">
          <button
            type="button"
            className="app-card-title"
            onClick={() => onEdit(application)}
          >
            {application.university}
          </button>
          <p className="app-card-area">{application.researchArea}</p>
        </div>

        <label htmlFor={`card-status-${application._id}`} className="sr-only">
          Status for {application.university}
        </label>
        <select
          id={`card-status-${application._id}`}
          className={`status-select ${statusClass}`}
          value={application.status}
          disabled={isUpdating}
          onChange={(e) => onStatusChange(application, e.target.value)}
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="app-card-details">
        {application.professor && (
          <div className="card-detail-row">
            <User size={14} aria-hidden="true" />
            <span>{application.professor}</span>
          </div>
        )}
        {application.country && (
          <div className="card-detail-row">
            <Globe size={14} aria-hidden="true" />
            <span>{application.country}</span>
          </div>
        )}
        {application.contactEmail && (
          <div className="card-detail-row">
            <Mail size={14} aria-hidden="true" />
            <a href={`mailto:${application.contactEmail}`} className="card-link">
              {application.contactEmail}
            </a>
          </div>
        )}
      </div>

      {application.notes && (
        <p className="app-card-notes">{application.notes}</p>
      )}

      <div className="app-card-footer">
        <DeadlineBadge deadline={application.deadline} status={application.status} />

        <div className="row-actions">
          {safeLink && (
            <a
              href={application.opportunityLink}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-btn"
              aria-label={`Open opportunity link for ${application.university}`}
              title="Open opportunity link"
            >
              <ExternalLink size={15} />
            </a>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(application)}
            aria-label={`Edit ${application.university}`}
            title="Edit application"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            onClick={() => onDelete(application)}
            aria-label={`Delete ${application.university}`}
            title="Delete application"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
