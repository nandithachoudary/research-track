import { ExternalLink, Mail, Pencil, Trash2 } from 'lucide-react';
import { APPLICATION_STATUSES, STATUS_META } from '../utils/constants.js';
import { isSafeHttpUrl } from '../utils/validation.js';
import DeadlineBadge from './DeadlineBadge.jsx';

export default function ApplicationTable({
  applications,
  onEdit,
  onDelete,
  onStatusChange,
  updatingId,
}) {
  return (
    <div className="table-container">
      <table className="app-table">
        <thead>
          <tr>
            <th scope="col">University &amp; Area</th>
            <th scope="col">Professor</th>
            <th scope="col">Country</th>
            <th scope="col">Deadline</th>
            <th scope="col">Status</th>
            <th scope="col" className="col-actions">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => {
            const safeLink = isSafeHttpUrl(app.opportunityLink);
            const statusClass = STATUS_META[app.status]?.className || 'status-to-apply';
            const isUpdating = updatingId === app._id;

            return (
              <tr key={app._id}>
                <td>
                  <div className="cell-primary">
                    <button
                      type="button"
                      className="cell-title-btn"
                      onClick={() => onEdit(app)}
                      title="View or edit application"
                    >
                      {app.university}
                    </button>
                    {safeLink && (
                      <a
                        href={app.opportunityLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-icon-link"
                        aria-label={`Open opportunity link for ${app.university}`}
                        title="Open opportunity link"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                  <div className="cell-secondary">{app.researchArea}</div>
                </td>
                <td>
                  <div className="cell-text">{app.professor || <span className="muted-dash">—</span>}</div>
                  {app.contactEmail && (
                    <a
                      href={`mailto:${app.contactEmail}`}
                      className="cell-email-link"
                      title={`Email ${app.contactEmail}`}
                    >
                      <Mail size={12} aria-hidden="true" />
                      <span>{app.contactEmail}</span>
                    </a>
                  )}
                </td>
                <td className="cell-text">
                  {app.country || <span className="muted-dash">—</span>}
                </td>
                <td>
                  <DeadlineBadge deadline={app.deadline} status={app.status} />
                </td>
                <td>
                  <label htmlFor={`status-${app._id}`} className="sr-only">
                    Status for {app.university}
                  </label>
                  <select
                    id={`status-${app._id}`}
                    className={`status-select ${statusClass}`}
                    value={app.status}
                    disabled={isUpdating}
                    onChange={(e) => onStatusChange(app, e.target.value)}
                  >
                    {APPLICATION_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="col-actions">
                  <div className="row-actions">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onEdit(app)}
                      aria-label={`Edit ${app.university}`}
                      title="Edit application"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn icon-btn-danger"
                      onClick={() => onDelete(app)}
                      aria-label={`Delete ${app.university}`}
                      title="Delete application"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
