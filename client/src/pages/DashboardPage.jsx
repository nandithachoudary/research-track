import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import {
  createApplication,
  deleteApplication,
  getApplications,
  updateApplication,
} from '../services/api.js';
import { APPLICATION_STATUSES, SORT_OPTIONS } from '../utils/constants.js';
import ApplicationCard from '../components/ApplicationCard.jsx';
import ApplicationFormModal from '../components/ApplicationFormModal.jsx';
import ApplicationTable from '../components/ApplicationTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FilterBar from '../components/FilterBar.jsx';
import Navbar from '../components/Navbar.jsx';
import StatsCards from '../components/StatsCards.jsx';
import Toast from '../components/Toast.jsx';

export default function DashboardPage() {
  const [allApplications, setAllApplications] = useState([]);
  const [applications, setApplications] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortValue, setSortValue] = useState('deadline:asc');
  const [viewMode, setViewMode] = useState('table');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formServerError, setFormServerError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [toast, setToast] = useState(null);

  // Debounce search input to reduce API calls while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const activeSort = useMemo(() => {
    return SORT_OPTIONS.find((opt) => opt.value === sortValue) || SORT_OPTIONS[0];
  }, [sortValue]);

  const hasActiveFilters = Boolean(debouncedSearch || statusFilter !== 'All');

  const loadData = useCallback(
    async ({ signal, showInitialLoader = false } = {}) => {
      if (showInitialLoader) {
        setIsInitialLoading(true);
      } else {
        setIsRefreshing(true);
      }
      setErrorMessage('');

      try {
        const filteredPromise = getApplications({
          search: debouncedSearch,
          status: statusFilter,
          sortBy: activeSort.sortBy,
          order: activeSort.order,
          signal,
        });

        if (hasActiveFilters) {
          const [filteredRes, allRes] = await Promise.all([
            filteredPromise,
            getApplications({ sortBy: 'deadline', order: 'asc', signal }),
          ]);
          setApplications(filteredRes.data || []);
          setAllApplications(allRes.data || []);
        } else {
          const res = await filteredPromise;
          const rows = res.data || [];
          setApplications(rows);
          setAllApplications(rows);
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        setErrorMessage(err.message || 'Failed to load applications.');
      } finally {
        setIsInitialLoading(false);
        setIsRefreshing(false);
      }
    },
    [debouncedSearch, statusFilter, activeSort, hasActiveFilters]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadData({ signal: controller.signal, showInitialLoader: isInitialLoading });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, statusFilter, activeSort]);

  const statusCounts = useMemo(() => {
    const counts = { All: allApplications.length };
    for (const status of APPLICATION_STATUSES) {
      counts[status] = 0;
    }
    for (const app of allApplications) {
      if (counts[app.status] !== undefined) {
        counts[app.status] += 1;
      }
    }
    return counts;
  }, [allApplications]);

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  function openAddModal() {
    setEditingApplication(null);
    setFormServerError('');
    setIsFormOpen(true);
  }

  function openEditModal(application) {
    setEditingApplication(application);
    setFormServerError('');
    setIsFormOpen(true);
  }

  function closeFormModal() {
    if (isSubmitting) return;
    setIsFormOpen(false);
    setEditingApplication(null);
    setFormServerError('');
  }

  async function handleFormSubmit(payload) {
    setIsSubmitting(true);
    setFormServerError('');

    try {
      if (editingApplication?._id) {
        await updateApplication(editingApplication._id, payload);
        showToast('success', `Updated application for ${payload.university}.`);
      } else {
        await createApplication(payload);
        showToast('success', `Added application for ${payload.university}.`);
      }
      setIsFormOpen(false);
      setEditingApplication(null);
      await loadData();
    } catch (err) {
      setFormServerError(err.message || 'Unable to save application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleQuickStatusChange(application, newStatus) {
    if (newStatus === application.status) return;
    setUpdatingId(application._id);

    try {
      await updateApplication(application._id, { status: newStatus });
      showToast('success', `${application.university} marked as ${newStatus}.`);
      await loadData();
    } catch (err) {
      showToast('error', err.message || 'Could not update application status.');
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      await deleteApplication(deleteTarget._id);
      const removedName = deleteTarget.university;
      setDeleteTarget(null);
      showToast('success', `Deleted application for ${removedName}.`);
      await loadData();
    } catch (err) {
      showToast('error', err.message || 'Could not delete application.');
    } finally {
      setIsDeleting(false);
    }
  }

  function handleClearFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
  }

  return (
    <div className="app-shell">
      <Navbar onAddClick={openAddModal} totalCount={allApplications.length} />

      <main className="main-content">
        <StatsCards applications={allApplications} />

        <FilterBar
          search={searchInput}
          onSearchChange={setSearchInput}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          sortValue={sortValue}
          onSortChange={setSortValue}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onClearFilters={handleClearFilters}
          hasActiveFilters={Boolean(searchInput.trim() || statusFilter !== 'All')}
          statusCounts={statusCounts}
        />

        {errorMessage && (
          <div className="alert alert-error error-banner" role="alert">
            <div className="error-banner-text">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => loadData({ showInitialLoader: allApplications.length === 0 })}
            >
              <RefreshCw size={14} />
              <span>Retry</span>
            </button>
          </div>
        )}

        <section className="results-section" aria-label="Applications list">
          <div className="results-header">
            <h2 className="section-title">
              Applications
              <span className="count-pill">{applications.length}</span>
            </h2>
            {isRefreshing && (
              <span className="refresh-indicator" aria-live="polite">
                <Loader2 size={14} className="spin" aria-hidden="true" />
                Updating...
              </span>
            )}
          </div>

          {isInitialLoading ? (
            <div className="loading-state" role="status" aria-live="polite">
              <Loader2 size={28} className="spin" aria-hidden="true" />
              <p>Loading applications...</p>
            </div>
          ) : applications.length === 0 ? (
            <EmptyState
              hasActiveFilters={hasActiveFilters}
              onAddClick={openAddModal}
              onClearFilters={handleClearFilters}
            />
          ) : (
            <>
              <div className={`view-table-wrapper ${viewMode === 'table' ? 'show-desktop' : 'hide-all'}`}>
                <ApplicationTable
                  applications={applications}
                  onEdit={openEditModal}
                  onDelete={setDeleteTarget}
                  onStatusChange={handleQuickStatusChange}
                  updatingId={updatingId}
                />
              </div>

              <div className={`cards-grid ${viewMode === 'cards' ? 'show-all' : 'show-mobile-only'}`}>
                {applications.map((app) => (
                  <ApplicationCard
                    key={app._id}
                    application={app}
                    onEdit={openEditModal}
                    onDelete={setDeleteTarget}
                    onStatusChange={handleQuickStatusChange}
                    isUpdating={updatingId === app._id}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>ResearchTrack · Built for managing research internship applications</p>
      </footer>

      <ApplicationFormModal
        isOpen={isFormOpen}
        initialData={editingApplication}
        onClose={closeFormModal}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
        serverError={formServerError}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete application?"
        message={
          deleteTarget
            ? `This will permanently remove your application for ${deleteTarget.university} (${deleteTarget.researchArea}). This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete application"
        isLoading={isDeleting}
        onCancel={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
