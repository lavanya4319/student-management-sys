const pool = require('../config/db');

(async () => {
  try {
    const res = await pool.query(`
      INSERT INTO fees(student_id, amount, status, description, due_date, created_at)
      SELECT s.id, 1500, 'pending', 'Extra demo pending fee', CURRENT_DATE + INTERVAL '10 days', NOW()
      FROM students s
    `);

    console.log('Inserted extra pending fees for all students.');
    process.exit(0);
  } catch (err) {
    console.error('Failed to insert extra pending fees:', err);
    process.exit(1);
  }
})();
