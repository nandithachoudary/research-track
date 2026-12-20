import { Search, X, LayoutGrid, List, ArrowUpDown } from 'lucide-react';
import { SORT_OPTIONS, STATUS_FILTER_OPTIONS } from '../utils/constants.js';

export default function FilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortValue,
  onSortChange,
  viewMode,
  onViewModeChange,
  onClearFilters,
  hasActiveFilters,
  statusCounts,
}) {
  return (
    <section className="filter-bar" aria-label="Search, filter, and sort applications">
      <div className="filter-controls">
        <div className="search-field">
          <Search size={17} className="search-icon" aria-hidden="true" />
          <label htmlFor="search-applications" className="sr-only">
            Search applications by university, professor, or research area
          </label>
          <input
            id="search-applications"
            type="search"
            className="input search-input"
            placeholder="Search university, professor, or research area..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            autoComplete="off"
          />
          {search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="filter-right">
          <div className="select-wrapper">
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="status-filter"
              className="select"
              value={statusFilter}
              onChange={(e) => onStatusChange(e.target.value)}
            >
              {STATUS_FILTER_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option === 'All'
                    ? `All Statuses (${statusCounts.All ?? 0})`
                    : `${option} (${statusCounts[option] ?? 0})`}
                </option>
              ))}
            </select>
          </div>

          <div className="select-wrapper sort-wrapper">
            <ArrowUpDown size={15} className="select-leading-icon" aria-hidden="true" />
            <label htmlFor="sort-applications" className="sr-only">
              Sort applications
            </label>
            <select
              id="sort-applications"
              className="select select-with-icon"
              value={sortValue}
              onChange={(e) => onSortChange(e.target.value)}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="view-toggle" role="group" aria-label="View layout">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => onViewModeChange('table')}
              aria-pressed={viewMode === 'table'}
              title="Table view"
            >
              <List size={17} />
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'cards' ? 'active' : ''}`}
              onClick={() => onViewModeChange('cards')}
              aria-pressed={viewMode === 'cards'}
              title="Card view"
            >
              <LayoutGrid size={17} />
            </button>
          </div>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="filter-meta">
          <span>Active filters applied</span>
          <button type="button" className="btn-link" onClick={onClearFilters}>
            Reset filters
          </button>
        </div>
      )}
    </section>
  );
}
