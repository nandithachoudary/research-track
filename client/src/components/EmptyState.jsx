import { FolderOpen, Plus, SearchX } from 'lucide-react';

export default function EmptyState({ hasActiveFilters, onAddClick, onClearFilters }) {
  if (hasActiveFilters) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <SearchX size={28} />
        </div>
        <h3 className="empty-title">No matching applications</h3>
        <p className="empty-description">
          Try adjusting your search keywords or clearing the status filter.
        </p>
        <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">
        <FolderOpen size={28} />
      </div>
      <h3 className="empty-title">No applications tracked yet</h3>
      <p className="empty-description">
        Add your first research internship application to keep deadlines, contacts, and
        statuses organized in one place.
      </p>
      <button type="button" className="btn btn-primary" onClick={onAddClick}>
        <Plus size={18} />
        <span>Add First Application</span>
      </button>
    </div>
  );
}
