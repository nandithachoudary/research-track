import { useEffect, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  EMPTY_APPLICATION_FORM,
  MAX_LENGTHS,
} from '../utils/constants.js';
import { toDateInputValue } from '../utils/dateUtils.js';
import { validateApplicationForm } from '../utils/validation.js';

function mapApplicationToForm(application) {
  if (!application) return { ...EMPTY_APPLICATION_FORM };
  return {
    university: application.university || '',
    professor: application.professor || '',
    researchArea: application.researchArea || '',
    country: application.country || '',
    contactEmail: application.contactEmail || '',
    deadline: toDateInputValue(application.deadline),
    status: application.status || 'To Apply',
    opportunityLink: application.opportunityLink || '',
    notes: application.notes || '',
  };
}

export default function ApplicationFormModal({
  isOpen,
  initialData,
  onClose,
  onSubmit,
  isSubmitting,
  serverError,
}) {
  const [values, setValues] = useState(() => mapApplicationToForm(initialData));
  const [errors, setErrors] = useState({});
  const universityInputRef = useRef(null);

  const isEditing = Boolean(initialData && initialData._id);

  useEffect(() => {
    if (isOpen) {
      setValues(mapApplicationToForm(initialData));
      setErrors({});
      setTimeout(() => {
        universityInputRef.current?.focus();
      }, 0);
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function handleBlur(event) {
    const { name } = event.target;
    const validationErrors = validateApplicationForm(values);
    if (validationErrors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validationErrors[name] }));
    }
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    const validationErrors = validateApplicationForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstInvalidField = Object.keys(validationErrors)[0];
      const fieldElement = document.getElementById(`form-${firstInvalidField}`);
      fieldElement?.focus();
      return;
    }

    const payload = {
      university: values.university.trim(),
      professor: values.professor.trim(),
      researchArea: values.researchArea.trim(),
      country: values.country.trim(),
      contactEmail: values.contactEmail.trim(),
      deadline: values.deadline ? values.deadline : null,
      status: values.status,
      opportunityLink: values.opportunityLink.trim(),
      notes: values.notes.trim(),
    };

    await onSubmit(payload);
  }

  const notesCount = values.notes.length;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        className="modal modal-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="application-modal-title" className="modal-title">
              {isEditing ? 'Edit Application' : 'Add Application'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update internship details, contact info, or application status.'
                : 'Track a new research internship opportunity.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} noValidate className="modal-form">
          {serverError && (
            <div className="alert alert-error" role="alert">
              {serverError}
            </div>
          )}

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="form-university" className="form-label">
                University <span className="required-star" aria-hidden="true">*</span>
              </label>
              <input
                ref={universityInputRef}
                id="form-university"
                name="university"
                type="text"
                className={`input ${errors.university ? 'input-error' : ''}`}
                value={values.university}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={MAX_LENGTHS.university}
                placeholder="e.g., ETH Zurich"
                required
                aria-invalid={Boolean(errors.university)}
                aria-describedby={errors.university ? 'err-university' : undefined}
              />
              {errors.university && (
                <p id="err-university" className="field-error" role="alert">
                  {errors.university}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="form-researchArea" className="form-label">
                Research Area <span className="required-star" aria-hidden="true">*</span>
              </label>
              <input
                id="form-researchArea"
                name="researchArea"
                type="text"
                className={`input ${errors.researchArea ? 'input-error' : ''}`}
                value={values.researchArea}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={MAX_LENGTHS.researchArea}
                placeholder="e.g., Distributed Systems"
                required
                aria-invalid={Boolean(errors.researchArea)}
                aria-describedby={errors.researchArea ? 'err-researchArea' : undefined}
              />
              {errors.researchArea && (
                <p id="err-researchArea" className="field-error" role="alert">
                  {errors.researchArea}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="form-professor" className="form-label">
                Professor / Lab
              </label>
              <input
                id="form-professor"
                name="professor"
                type="text"
                className={`input ${errors.professor ? 'input-error' : ''}`}
                value={values.professor}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={MAX_LENGTHS.professor}
                placeholder="e.g., Dr. Elena Rostova"
                aria-invalid={Boolean(errors.professor)}
                aria-describedby={errors.professor ? 'err-professor' : undefined}
              />
              {errors.professor && (
                <p id="err-professor" className="field-error" role="alert">
                  {errors.professor}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="form-country" className="form-label">
                Country
              </label>
              <input
                id="form-country"
                name="country"
                type="text"
                className={`input ${errors.country ? 'input-error' : ''}`}
                value={values.country}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={MAX_LENGTHS.country}
                placeholder="e.g., Switzerland"
                aria-invalid={Boolean(errors.country)}
                aria-describedby={errors.country ? 'err-country' : undefined}
              />
              {errors.country && (
                <p id="err-country" className="field-error" role="alert">
                  {errors.country}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="form-contactEmail" className="form-label">
                Contact Email
              </label>
              <input
                id="form-contactEmail"
                name="contactEmail"
                type="email"
                className={`input ${errors.contactEmail ? 'input-error' : ''}`}
                value={values.contactEmail}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={MAX_LENGTHS.contactEmail}
                placeholder="professor@university.edu"
                aria-invalid={Boolean(errors.contactEmail)}
                aria-describedby={errors.contactEmail ? 'err-contactEmail' : undefined}
              />
              {errors.contactEmail && (
                <p id="err-contactEmail" className="field-error" role="alert">
                  {errors.contactEmail}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="form-deadline" className="form-label">
                Application Deadline
              </label>
              <input
                id="form-deadline"
                name="deadline"
                type="date"
                className={`input ${errors.deadline ? 'input-error' : ''}`}
                value={values.deadline}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(errors.deadline)}
                aria-describedby={errors.deadline ? 'err-deadline' : undefined}
              />
              {errors.deadline && (
                <p id="err-deadline" className="field-error" role="alert">
                  {errors.deadline}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="form-status" className="form-label">
                Status <span className="required-star" aria-hidden="true">*</span>
              </label>
              <select
                id="form-status"
                name="status"
                className={`select ${errors.status ? 'input-error' : ''}`}
                value={values.status}
                onChange={handleChange}
                aria-invalid={Boolean(errors.status)}
                aria-describedby={errors.status ? 'err-status' : undefined}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {errors.status && (
                <p id="err-status" className="field-error" role="alert">
                  {errors.status}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="form-opportunityLink" className="form-label">
                Opportunity Link
              </label>
              <input
                id="form-opportunityLink"
                name="opportunityLink"
                type="url"
                className={`input ${errors.opportunityLink ? 'input-error' : ''}`}
                value={values.opportunityLink}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={MAX_LENGTHS.opportunityLink}
                placeholder="https://university.edu/summer-research"
                aria-invalid={Boolean(errors.opportunityLink)}
                aria-describedby={
                  errors.opportunityLink ? 'err-opportunityLink' : undefined
                }
              />
              {errors.opportunityLink && (
                <p id="err-opportunityLink" className="field-error" role="alert">
                  {errors.opportunityLink}
                </p>
              )}
            </div>

            <div className="form-field form-field-full">
              <div className="label-row">
                <label htmlFor="form-notes" className="form-label">
                  Notes
                </label>
                <span
                  className={`char-counter ${
                    notesCount > MAX_LENGTHS.notes ? 'char-counter-over' : ''
                  }`}
                >
                  {notesCount} / {MAX_LENGTHS.notes}
                </span>
              </div>
              <textarea
                id="form-notes"
                name="notes"
                rows={4}
                className={`input textarea ${errors.notes ? 'input-error' : ''}`}
                value={values.notes}
                onChange={handleChange}
                onBlur={handleBlur}
                maxLength={MAX_LENGTHS.notes}
                placeholder="Required documents, follow-up dates, lab papers to read..."
                aria-invalid={Boolean(errors.notes)}
                aria-describedby={errors.notes ? 'err-notes' : undefined}
              />
              {errors.notes && (
                <p id="err-notes" className="field-error" role="alert">
                  {errors.notes}
                </p>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting && <Loader2 size={16} className="spin" aria-hidden="true" />}
              <span>
                {isSubmitting
                  ? 'Saving...'
                  : isEditing
                    ? 'Save Changes'
                    : 'Create Application'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
