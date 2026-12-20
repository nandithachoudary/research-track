import { afterEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import Application from '../src/models/Application.js';

const VALID_ID = '507f1f77bcf86cd799439011';

function makeQueryChain(result) {
  return {
    sort() {
      return this;
    },
    lean: async () => result,
  };
}

afterEach(() => {
  mock.restoreAll();
});

describe('ResearchTrack REST API (mocked database layer)', () => {
  it('GET /api/health returns service health payload', async () => {
    const res = await request(app).get('/api/health');

    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'ResearchTrack API');
    assert.ok(typeof res.body.database === 'string');
    assert.ok(typeof res.body.timestamp === 'string');
  });

  it('GET /api/applications returns sorted applications with null deadlines last', async () => {
    const rows = [
      { _id: '1', university: 'No Deadline Lab', deadline: null, status: 'To Apply' },
      {
        _id: '2',
        university: 'Late Lab',
        deadline: '2027-02-01T00:00:00.000Z',
        status: 'To Apply',
      },
      {
        _id: '3',
        university: 'Early Lab',
        deadline: '2026-12-25T00:00:00.000Z',
        status: 'Applied',
      },
    ];

    const findMock = mock.method(Application, 'find', () => makeQueryChain(rows));

    const res = await request(app).get('/api/applications?sortBy=deadline&order=asc');

    assert.equal(res.status, 200);
    assert.equal(res.body.count, 3);
    assert.deepEqual(
      res.body.data.map((item) => item.university),
      ['Early Lab', 'Late Lab', 'No Deadline Lab']
    );
    assert.equal(findMock.mock.callCount(), 1);
  });

  it('GET /api/applications escapes special regex characters in search queries', async () => {
    let capturedFilter = null;
    mock.method(Application, 'find', (filter) => {
      capturedFilter = filter;
      return makeQueryChain([]);
    });

    const res = await request(app).get('/api/applications?search=C%2B%2B%20(NLP)&status=Applied');

    assert.equal(res.status, 200);
    assert.equal(capturedFilter.status, 'Applied');
    assert.equal(capturedFilter.$or.length, 3);
    assert.doesNotThrow(() => capturedFilter.$or[0].university.test('C++ (NLP)'));
    assert.equal(capturedFilter.$or[0].university.test('C++ (NLP)'), true);
  });

  it('GET /api/applications rejects invalid status, sortBy, and order parameters', async () => {
    const badStatus = await request(app).get('/api/applications?status=Pending');
    assert.equal(badStatus.status, 400);

    const badSort = await request(app).get('/api/applications?sortBy=password');
    assert.equal(badSort.status, 400);

    const badOrder = await request(app).get('/api/applications?order=sideways');
    assert.equal(badOrder.status, 400);
  });

  it('GET /api/applications/:id handles invalid ID, missing record, and found record', async () => {
    const invalidRes = await request(app).get('/api/applications/not-an-object-id');
    assert.equal(invalidRes.status, 400);
    assert.match(invalidRes.body.error.message, /invalid application id/i);

    mock.method(Application, 'findById', () => ({ lean: async () => null }));
    const missingRes = await request(app).get(`/api/applications/${VALID_ID}`);
    assert.equal(missingRes.status, 404);

    mock.restoreAll();
    const record = { _id: VALID_ID, university: 'MIT', researchArea: 'Systems' };
    mock.method(Application, 'findById', () => ({ lean: async () => record }));
    const foundRes = await request(app).get(`/api/applications/${VALID_ID}`);
    assert.equal(foundRes.status, 200);
    assert.deepEqual(foundRes.body.data, record);
  });

  it('POST /api/applications creates a record and whitelists fields', async () => {
    let capturedPayload = null;
    mock.method(Application, 'create', async (payload) => {
      capturedPayload = payload;
      return { _id: VALID_ID, ...payload };
    });

    const res = await request(app).post('/api/applications').send({
      university: '  EPFL  ',
      researchArea: '  Distributed Systems ',
      deadline: '2027-01-15',
      injectedField: 'should-be-ignored',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.data._id, VALID_ID);
    assert.equal(capturedPayload.university, 'EPFL');
    assert.equal(capturedPayload.researchArea, 'Distributed Systems');
    assert.equal('injectedField' in capturedPayload, false);
    assert.equal(capturedPayload.deadline.toISOString(), '2027-01-15T00:00:00.000Z');
  });

  it('POST /api/applications returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send('{"university": "MIT",');

    assert.equal(res.status, 400);
    assert.match(res.body.error.message, /malformed json/i);
  });

  it('POST /api/applications returns 400 when Mongoose validation fails', async () => {
    mock.method(Application, 'create', async (payload) => {
      const doc = new Application(payload);
      await doc.validate();
      return doc;
    });

    const res = await request(app).post('/api/applications').send({
      university: '',
      researchArea: 'AI',
      contactEmail: 'invalid-email',
    });

    assert.equal(res.status, 400);
    assert.ok(Array.isArray(res.body.error.details));
    assert.ok(res.body.error.details.length >= 2);
  });

  it('PATCH /api/applications/:id updates allowed fields with validators enabled', async () => {
    let capturedOptions = null;
    let capturedUpdate = null;
    mock.method(Application, 'findByIdAndUpdate', async (_id, update, options) => {
      capturedUpdate = update;
      capturedOptions = options;
      return { _id: VALID_ID, university: 'MIT', researchArea: 'AI', status: 'Interview' };
    });

    const res = await request(app)
      .patch(`/api/applications/${VALID_ID}`)
      .send({ status: 'Interview', extraField: 'ignore-me' });

    assert.equal(res.status, 200);
    assert.deepEqual(capturedUpdate, { $set: { status: 'Interview' } });
    assert.equal(capturedOptions.new, true);
    assert.equal(capturedOptions.runValidators, true);
  });

  it('PATCH /api/applications/:id handles invalid ID, empty payload, and missing record', async () => {
    const badId = await request(app).patch('/api/applications/123').send({ status: 'Applied' });
    assert.equal(badId.status, 400);

    const emptyUpdate = await request(app)
      .patch(`/api/applications/${VALID_ID}`)
      .send({ unknown: 'value' });
    assert.equal(emptyUpdate.status, 400);

    mock.method(Application, 'findByIdAndUpdate', async () => null);
    const missing = await request(app)
      .patch(`/api/applications/${VALID_ID}`)
      .send({ status: 'Applied' });
    assert.equal(missing.status, 404);
  });

  it('DELETE /api/applications/:id deletes existing record and handles errors', async () => {
    const badId = await request(app).delete('/api/applications/bad-id');
    assert.equal(badId.status, 400);

    mock.method(Application, 'findByIdAndDelete', async () => null);
    const missing = await request(app).delete(`/api/applications/${VALID_ID}`);
    assert.equal(missing.status, 404);

    mock.restoreAll();
    mock.method(Application, 'findByIdAndDelete', async (id) => ({ _id: id }));
    const deleted = await request(app).delete(`/api/applications/${VALID_ID}`);
    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.data.id, VALID_ID);
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    assert.equal(res.status, 404);
  });

  it('returns 500 without leaking internal error details on unexpected DB failure', async () => {
    mock.method(console, 'error', () => {});
    mock.method(Application, 'find', () => {
      throw new Error('mongodb+srv://secret-user:secret-pass@cluster/db');
    });

    const res = await request(app).get('/api/applications');
    assert.equal(res.status, 500);
    assert.equal(res.body.error.message.includes('secret'), false);
  });
});
