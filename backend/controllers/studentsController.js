const pool = require("../config/db");

const getStudents = async (req, res) => {
  try {
    if (req.user?.role === 'student') {
      const ownStudentResult = await pool.query(
        'SELECT id FROM students WHERE user_id = $1',
        [req.user.id]
      );
      const ownStudentId = ownStudentResult.rows[0]?.id;

      if (!ownStudentId) {
        return res.status(404).json({ success: false, message: 'Student record not found' });
      }

      const result = await pool.query(
        `SELECT s.*, u.full_name AS user_full_name, u.email AS user_email
         FROM students s
         LEFT JOIN users u ON s.user_id = u.id
         WHERE s.id = $1
         ORDER BY s.id`,
        [ownStudentId]
      );
      return res.json({ success: true, students: result.rows });
    }

    const result = await pool.query(
      `SELECT s.*, u.full_name AS user_full_name, u.email AS user_email
       FROM students s
       LEFT JOIN users u ON s.user_id = u.id
       ORDER BY s.id`
    );
    res.json({ success: true, students: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user?.role === 'student') {
      const ownStudentResult = await pool.query(
        'SELECT id FROM students WHERE user_id = $1',
        [req.user.id]
      );
      const ownStudentId = ownStudentResult.rows[0]?.id;

      if (!ownStudentId || Number(ownStudentId) !== Number(id)) {
        return res.status(403).json({
          success: false,
          message: 'You can only access your own student account',
        });
      }
    }

    const result = await pool.query(
      `SELECT s.*, u.full_name AS user_full_name, u.email AS user_email
       FROM students s
       LEFT JOIN users u ON s.user_id = u.id
       WHERE s.id = $1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const createStudent = async (req, res) => {
  try {
    console.log('Create student request body:', req.body);

    // ensure common student columns exist to accept form fields from frontend
    await pool.query("ALTER TABLE students ADD COLUMN IF NOT EXISTS roll_no VARCHAR(100)");
    await pool.query("ALTER TABLE students ADD COLUMN IF NOT EXISTS roll_number VARCHAR(100)");
    await pool.query("ALTER TABLE students ADD COLUMN IF NOT EXISTS section VARCHAR(50)");
    await pool.query("ALTER TABLE students ADD COLUMN IF NOT EXISTS department VARCHAR(100)");
    await pool.query("ALTER TABLE students ADD COLUMN IF NOT EXISTS phone VARCHAR(50)");
    await pool.query("ALTER TABLE students ADD COLUMN IF NOT EXISTS email VARCHAR(255)");
    await pool.query("ALTER TABLE students ADD COLUMN IF NOT EXISTS address TEXT");
    await pool.query("ALTER TABLE students ADD COLUMN IF NOT EXISTS aadhaar VARCHAR(100)");
    await pool.query("ALTER TABLE students ADD COLUMN IF NOT EXISTS \"class\" VARCHAR(100)");

    // Build dynamic insert using only columns present in the students table
    const colRes = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name='students'"
    );
    const cols = colRes.rows.map((r) => r.column_name);
    const payload = { ...req.body };

    // If students table does not have full_name but has user_id, and client provided full_name,
    // create a users record and set payload.user_id so name is available via join.
    const hasFullNameCol = cols.includes('full_name');
    const hasUserIdCol = cols.includes('user_id');
    if (!hasFullNameCol && hasUserIdCol && payload.full_name) {
      // check that users table exists
      const usersTable = await pool.query(
        "SELECT table_name FROM information_schema.tables WHERE table_name='users'"
      );
      if (usersTable.rows.length > 0) {
        const timestamp = Date.now();
        const genEmail = `student+${timestamp}@local.test`;
        try {
          const u = await pool.query(
            'INSERT INTO users(full_name, email, password, role) VALUES($1,$2,$3,$4) RETURNING id',
            [payload.full_name, genEmail, '', 'student']
          );
          payload.user_id = u.rows[0].id;
        } catch (e) {
          // if user creation fails, log and continue — we'll still try to insert student without user_id
          console.error('Failed to create linked user for student:', e.message);
        }
      }
    }

    const payloadKeys = Object.keys(payload).filter((k) => cols.includes(k));
    console.log('Detected student table columns:', cols);
    console.log('Filtered payload keys to insert:', payloadKeys);
    if (payloadKeys.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid student fields provided' });
    }

    const values = payloadKeys.map((k) => payload[k]);
    const placeholders = payloadKeys.map((_, i) => `$${i + 1}`).join(',');
    const quotedColumns = payloadKeys.map((k) => `"${k}"`).join(',');
    const insertSql = `INSERT INTO students(${quotedColumns}) VALUES(${placeholders}) RETURNING *`;

    const result = await pool.query(insertSql, values);
    res.status(201).json({ success: true, student: result.rows[0] });
  } catch (err) {
    console.error('Create student error:', err);
    // handle unique constraint violations gracefully
    if (err.code === '23505') {
      return res.status(400).json({ success: false, message: 'Duplicate value', detail: err.detail || err.message });
    }
    res.status(500).json({ success: false, message: "Server error", detail: err.message });
  }
};

const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;

    // Get allowed columns
    const colRes = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name='students'"
    );
    const cols = colRes.rows.map((r) => r.column_name);

    const payloadKeys = Object.keys(req.body).filter((k) => cols.includes(k));
    if (payloadKeys.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid student fields provided' });
    }

    const values = payloadKeys.map((k) => req.body[k]);
    const setClause = payloadKeys.map((k, i) => `${k}=$${i + 1}`).join(', ');
    const sql = `UPDATE students SET ${setClause} WHERE id=$${payloadKeys.length + 1} RETURNING *`;
    const result = await pool.query(sql, [...values, id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Student not found' });
    // If client sent full_name but students table doesn't store it, update linked users.name
    const payload = req.body;
    const hasFullNameCol = cols.includes('full_name');
    if (!hasFullNameCol && payload.full_name) {
      const user_id = result.rows[0].user_id;
      if (user_id) {
        try {
          await pool.query('UPDATE users SET full_name=$1 WHERE id=$2', [payload.full_name, user_id]);
        } catch (e) {
          console.error('Failed to update linked user name:', e.message);
        }
      }
    }
    res.json({ success: true, student: result.rows[0] });
  } catch (err) {
    console.error('Update student error:', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM students WHERE id=$1 RETURNING *', [id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student: result.rows[0] });
  } catch (err) {
    console.error('Delete student error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
