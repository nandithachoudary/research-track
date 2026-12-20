import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import Application, {
  APPLICATION_STATUSES,
  isValidEmail,
  isValidHttpUrl,
} from '../src/models/Application.js';
import {
  parseDeadline,
  sanitizeApplicationPayload,
} from '../src/controllers/applicationController.js';
import { HttpError } from '../src/middleware/errorHandler.js';

describe('Application model schema validation', () => {
  it('accepts a valid minimal application and applies defaults', async () => {
    const doc = new Application({
      university: '  MIT  ',
      researchArea: '  Machine Learning  ',
    });

    const err = await doc.validate();
    assert.equal(err, undefined);
    assert.equal(doc.university, 'MIT');
    assert.equal(doc.researchArea, 'Machine Learning');
    assert.equal(doc.professor, '');
    assert.equal(doc.country, '');
    assert.equal(doc.contactEmail, '');
    assert.equal(doc.deadline, null);
    assert.equal(doc.status, 'To Apply');
    assert.equal(doc.opportunityLink, '');
    assert.equal(doc.notes, '');
  });

  it('requires university and researchArea (and rejects whitespace-only)', async () => {
    const doc = new Application({
      university: '   ',
      researchArea: '',
    });

    let err = null;
    try {
      await doc.validate();
    } catch (e) {
      err = e;
    }
    assert.ok(err);
    assert.ok(err.errors.university);
    assert.ok(err.errors.researchArea);
  });

  it('accepts all defined application statuses and rejects unknown values', async () => {
    for (const status of APPLICATION_STATUSES) {
      const doc = new Application({
        university: 'Stanford University',
        researchArea: 'Systems',
        status,
      });
      assert.equal(await doc.validate(), undefined);
    }

    const invalidDoc = new Application({
      university: 'Stanford University',
      researchArea: 'Systems',
      status: 'Waitlisted',
    });
    let err = null;
    try {
      await invalidDoc.validate();
    } catch (e) {
      err = e;
    }
    assert.ok(err?.errors.status);
  });

  it('validates optional contactEmail and lowercases valid emails', async () => {
    assert.equal(isValidEmail(''), true);
    assert.equal(isValidEmail('Prof.Smith@University.EDU'), true);
    assert.equal(isValidEmail('not-an-email'), false);
    assert.equal(isValidEmail('missing@domain'), false);

    const validDoc = new Application({
      university: 'ETH Zurich',
      researchArea: 'Robotics',
      contactEmail: '  Prof.Jane@ETHZ.CH ',
    });
    await validDoc.validate();
    assert.equal(validDoc.contactEmail, 'prof.jane@ethz.ch');

    const invalidDoc = new Application({
      university: 'ETH Zurich',
      researchArea: 'Robotics',
      contactEmail: 'bad-email',
    });
    let err = null;
    try {
      await invalidDoc.validate();
    } catch (e) {
      err = e;
    }
    assert.ok(err?.errors.contactEmail);
  });

  it('validates optional opportunityLink and blocks non-HTTP(S) schemes', async () => {
    assert.equal(isValidHttpUrl(''), true);
    assert.equal(isValidHttpUrl('https://example.edu/internship'), true);
    assert.equal(isValidHttpUrl('http://lab.example.org/apply'), true);
    assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
    assert.equal(isValidHttpUrl('ftp://files.example.edu/app'), false);
    assert.equal(isValidHttpUrl('not-a-url'), false);

    const unsafeDoc = new Application({
      university: 'Carnegie Mellon University',
      researchArea: 'NLP',
      opportunityLink: 'javascript:alert(1)',
    });
    let err = null;
    try {
      await unsafeDoc.validate();
    } catch (e) {
      err = e;
    }
    assert.ok(err?.errors.opportunityLink);
  });

  it('enforces maximum length of 2000 characters on notes', async () => {
    const okDoc = new Application({
      university: 'Oxford',
      researchArea: 'Quantum Computing',
      notes: 'a'.repeat(2000),
    });
    await okDoc.validate();

    const tooLongDoc = new Application({
      university: 'Oxford',
      researchArea: 'Quantum Computing',
      notes: 'a'.repeat(2001),
    });
    let err = null;
    try {
      await tooLongDoc.validate();
    } catch (e) {
      err = e;
    }
    assert.ok(err?.errors.notes);
  });

  it('enforces maximum lengths on text fields', async () => {
    const doc = new Application({
      university: 'u'.repeat(151),
      professor: 'p'.repeat(121),
      researchArea: 'r'.repeat(151),
      country: 'c'.repeat(101),
    });
    let err = null;
    try {
      await doc.validate();
    } catch (e) {
      err = e;
    }
    assert.ok(err?.errors.university);
    assert.ok(err?.errors.professor);
    assert.ok(err?.errors.researchArea);
    assert.ok(err?.errors.country);
  });
});

describe('Payload sanitization and deadline parsing', () => {
  it('whitelists allowed fields and ignores unexpected properties', () => {
    const result = sanitizeApplicationPayload({
      university: '  Toronto  ',
      researchArea: '  Computer Vision ',
      notes: '  Follow up  ',
      _id: '507f1f77bcf86cd799439011',
      isAdmin: true,
      createdAt: '2020-01-01',
    });

    assert.deepEqual(result, {
      university: 'Toronto',
      researchArea: 'Computer Vision',
      notes: 'Follow up',
    });
    assert.equal('_id' in result, false);
    assert.equal('isAdmin' in result, false);
    assert.equal('createdAt' in result, false);
  });

  it('rejects non-object bodies and empty updates', () => {
    assert.throws(
      () => sanitizeApplicationPayload(['invalid']),
      (err) => err instanceof HttpError && err.statusCode === 400
    );

    assert.throws(
      () => sanitizeApplicationPayload({ unknown: 'value' }, { isUpdate: true }),
      (err) => err instanceof HttpError && err.statusCode === 400
    );
  });

  it('rejects non-string values to prevent operator injection', () => {
    assert.throws(
      () =>
        sanitizeApplicationPayload({
          university: { $ne: '' },
          researchArea: 'AI',
        }),
      (err) => err instanceof HttpError && err.statusCode === 400
    );
  });

  it('parses YYYY-MM-DD as UTC midnight and rejects impossible calendar dates', () => {
    const parsed = parseDeadline('2026-12-20');
    assert.equal(parsed.toISOString(), '2026-12-20T00:00:00.000Z');

    assert.equal(parseDeadline(''), null);
    assert.equal(parseDeadline(null), null);

    assert.throws(
      () => parseDeadline('2026-02-30'),
      (err) => err instanceof HttpError && err.statusCode === 400
    );

    assert.throws(
      () => parseDeadline('not-a-date'),
      (err) => err instanceof HttpError && err.statusCode === 400
    );
  });
});
