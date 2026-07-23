const pool = require('./config/db');
(async () => {
  try {
    const user = await pool.query('SELECT id,email,role FROM users WHERE email=$1', ['student@gmail.com']);
    console.log('USER', user.rows);
    if (user.rows.length) {
      const studentByUserId = await pool.query('SELECT * FROM students WHERE user_id=$1', [user.rows[0].id]);
      const studentByEmail = await pool.query('SELECT * FROM students WHERE email=$1', ['student@gmail.com']);
      console.log('STUDENT_BY_USERID', studentByUserId.rows);
      console.log('STUDENT_BY_EMAIL', studentByEmail.rows);
    }
    process.exit(0);
  } catch (err) {
    console.error('ERROR', err);
    process.exit(1);
  }
})();
