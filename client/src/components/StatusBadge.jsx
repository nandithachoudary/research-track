import { STATUS_META } from '../utils/constants.js';

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { className: 'status-to-apply' };
  return (
    <span className={`status-badge ${meta.className}`}>
      <span className="status-dot" aria-hidden="true" />
      {status}
    </span>
  );
}
