const test = require('node:test');
const assert = require('node:assert/strict');
const pool = require('../config/db');
const { getStudentById } = require('../controllers/studentsController');

test('student cannot access another student profile by id', async () => {
  const originalQuery = pool.query;

  pool.query = async (sql) => {
    if (sql.includes('SELECT id FROM students WHERE user_id')) {
      return { rows: [{ id: 10 }] };
    }

    return { rows: [{ id: 99, full_name: 'Other Student' }] };
  };

  try {
    const req = {
      params: { id: '99' },
      user: { id: 1, role: 'student' },
    };

    let statusCode;
    let payload;
    const res = {
      status(code) {
        statusCode = code;
        return {
          json(body) {
            payload = body;
          },
        };
      },
      json(body) {
        payload = body;
      },
    };

    await getStudentById(req, res);

    assert.equal(statusCode, 403);
    assert.equal(payload.success, false);
    assert.match(payload.message, /own student account/i);
  } finally {
    pool.query = originalQuery;
  }
});
