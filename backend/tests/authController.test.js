const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { seedDemoUsers } = require('../controllers/authController');

test('seedDemoUsers resets existing demo passwords to the expected demo credentials', async () => {
  const email = 'admin@gmail.com';
  const wrongHash = await bcrypt.hash('wrong-password', 10);

  await pool.query('UPDATE users SET password = $1 WHERE LOWER(email) = LOWER($2)', [wrongHash, email]);
  await seedDemoUsers();

  const result = await pool.query('SELECT password FROM users WHERE LOWER(email) = LOWER($1)', [email]);
  assert.equal(result.rows.length, 1);

  const isMatch = await bcrypt.compare('admin123', result.rows[0].password);
  assert.equal(isMatch, true);
});
