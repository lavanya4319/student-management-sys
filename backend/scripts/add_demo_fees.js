const pool = require('../config/db');

(async () => {
  try {
    const res = await pool.query(`
      INSERT INTO fees(student_id, amount, status, description, due_date, created_at)
      SELECT s.id, 2500, 'pending', 'Demo pending fee', CURRENT_DATE + INTERVAL '7 days', NOW()
      FROM students s
      WHERE NOT EXISTS (
        SELECT 1 FROM fees f
        WHERE f.student_id = s.id AND f.description = 'Demo pending fee'
      )
    `);

    console.log('Demo pending fees inserted (if any missing)');
    process.exit(0);
  } catch (err) {
    console.error('Failed to insert demo fees:', err);
    process.exit(1);
  }
})();
