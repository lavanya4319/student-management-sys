const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// list parents with their linked children
const getParents = async (req, res) => {
  try {
    const q = `SELECT p.id, u.full_name, u.email, p.phone, p.address, p.aadhaar,
      json_agg(json_build_object('id', s.id, 'roll_no', COALESCE(s.roll_no, s.roll_number), 'class', s.class, 'year', s.year)) FILTER (WHERE s.id IS NOT NULL) AS children
      FROM parents p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN student_parent sp ON p.id = sp.parent_id
      LEFT JOIN students s ON sp.student_id = s.id
      GROUP BY p.id, u.full_name, u.email, p.phone, p.address, p.aadhaar
      ORDER BY u.full_name`;
    const r = await pool.query(q);
    res.json({ success: true, parents: r.rows });
  } catch (err) {
    console.error('getParents error', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

const getParentDashboard = async (req, res) => {
  try {
    const parentRes = await pool.query('SELECT id FROM parents WHERE user_id = $1', [req.user.id]);
    if (parentRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Parent profile not found' });
    }

    const parentId = parentRes.rows[0].id;
    const childrenRes = await pool.query(
      `SELECT s.id, s.roll_number, s.roll_no, s.section, s.department, s.year, u.full_name AS name
       FROM student_parent sp
       JOIN students s ON sp.student_id = s.id
       LEFT JOIN users u ON s.user_id = u.id
       WHERE sp.parent_id = $1`,
      [parentId]
    );

    const children = childrenRes.rows || [];
    const childIds = children.map((child) => child.id);

    const meetingRes = await pool.query(
      `SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status = 'pending')::int AS pending
       FROM meeting_requests
       WHERE parent_id = $1`,
      [parentId]
    );

    const notificationRes = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM notifications
       WHERE target_role = 'parent' OR target_role = 'all' OR target_user = $1`,
      [req.user.id]
    );

    let attendanceRate = 0;
    if (childIds.length > 0) {
      const attendanceRes = await pool.query(
        `SELECT COUNT(*) FILTER (WHERE status = 'present')::int AS present, COUNT(*)::int AS total
         FROM attendance
         WHERE student_id = ANY($1::int[])`,
        [childIds]
      );
      const present = attendanceRes.rows[0]?.present || 0;
      const total = attendanceRes.rows[0]?.total || 0;
      attendanceRate = total ? Math.round((present / total) * 100) : 0;
    }

    res.json({
      success: true,
      childrenCount: children.length,
      children,
      meetingRequests: {
        total: meetingRes.rows[0]?.total || 0,
        pending: meetingRes.rows[0]?.pending || 0,
      },
      notificationsCount: notificationRes.rows[0]?.total || 0,
      attendanceRate,
    });
  } catch (err) {
    console.error('getParentDashboard error', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

// create parent, create linked user and link to student(s) by roll_no or roll_number
const createParent = async (req, res) => {
  const { full_name, email, phone, address, aadhaar, children } = req.body;
  console.log('createParent called by user:', req.user ? req.user.id : null, 'body:', req.body);
  if (!full_name || !email) return res.status(400).json({ success: false, message: 'name and email required' });

  try {
    // ensure additional columns exist on parents
    await pool.query("ALTER TABLE parents ADD COLUMN IF NOT EXISTS address TEXT");
    await pool.query("ALTER TABLE parents ADD COLUMN IF NOT EXISTS aadhaar VARCHAR(100)");

    // upsert user
    let userId;
    const existing = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
    let plainPassword = null;
    if (existing.rows.length) {
      userId = existing.rows[0].id;
    } else {
      // generate simple password for demo; in production send a proper invite
      plainPassword = Math.random().toString(36).slice(-8);
      const hashed = bcrypt.hashSync(plainPassword, 8);
      const ir = await pool.query('INSERT INTO users(full_name,email,password,role) VALUES($1,$2,$3,$4) RETURNING id', [full_name, email, hashed, 'parent']);
      userId = ir.rows[0].id;
    }

    // insert parent row if not exists
    const prow = await pool.query('SELECT id FROM parents WHERE user_id=$1', [userId]);
    let parentId;
    if (prow.rows.length) parentId = prow.rows[0].id;
    else {
      const pr = await pool.query('INSERT INTO parents(user_id,phone,address,aadhaar) VALUES($1,$2,$3,$4) RETURNING id', [userId, phone||null, address||null, aadhaar||null]);
      parentId = pr.rows[0].id;
    }

    // link to children by roll_no, roll_number, or student id
    const childValues = Array.isArray(children)
      ? children
      : typeof children === 'string'
      ? children.split(',').map((c) => c.trim()).filter(Boolean)
      : [];

    for (const rawChild of childValues) {
      let studentId = null;
      if (typeof rawChild === 'number') {
        const sr = await pool.query('SELECT id FROM students WHERE id=$1', [rawChild]);
        if (sr.rows.length) studentId = sr.rows[0].id;
      } else if (typeof rawChild === 'string') {
        const childKey = rawChild.trim();
        if (!childKey) continue;

        const sr = await pool.query(
          `SELECT id FROM students WHERE roll_no = $1 OR roll_number = $1`,
          [childKey]
        );
        if (sr.rows.length) {
          studentId = sr.rows[0].id;
        } else {
          const sr2 = await pool.query(
            `SELECT id FROM students WHERE roll_no ILIKE $1 OR roll_number ILIKE $1`,
            [childKey]
          );
          if (sr2.rows.length) studentId = sr2.rows[0].id;
        }
      }

      if (studentId) {
        await pool.query('INSERT INTO student_parent(student_id,parent_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [studentId, parentId]);
      }
    }

    res.json({ success: true, message: 'Parent created', parentId, credentials: plainPassword ? { email, password: plainPassword } : null });
  } catch (err) {
    console.error('createParent error', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

const ensureMeetingRequestsTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS meeting_requests (
      id SERIAL PRIMARY KEY,
      parent_id INTEGER NOT NULL,
      parent_name VARCHAR(255),
      teacher_id INTEGER,
      teacher_name VARCHAR(255),
      title VARCHAR(255) NOT NULL,
      description TEXT,
      meeting_date DATE NOT NULL,
      meeting_time TIME NOT NULL,
      meeting_link VARCHAR(255),
      status VARCHAR(50) DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(parent_id) REFERENCES parents(id)
    )
  `);
  await pool.query("ALTER TABLE meeting_requests ADD COLUMN IF NOT EXISTS parent_name VARCHAR(255)");
  await pool.query("ALTER TABLE meeting_requests ADD COLUMN IF NOT EXISTS teacher_name VARCHAR(255)");
};

const ensureParentProfile = async (userId) => {
  const parentResult = await pool.query('SELECT id FROM parents WHERE user_id = $1', [userId]);
  if (parentResult.rows.length) {
    return parentResult.rows[0].id;
  }
  const insertResult = await pool.query('INSERT INTO parents(user_id) VALUES($1) RETURNING id', [userId]);
  return insertResult.rows[0].id;
};

// Create meeting request for teacher or parent
const createMeetingRequest = async (req, res) => {
  try {
    await ensureMeetingRequestsTable();

    const { parent_id, teacher_id, teacher_name: bodyTeacherName, title, description, meeting_date, meeting_time, meeting_link } = req.body;

    let parentId;
    let parentName = null;
    let teacherId;
    let teacherName;

    if (req.user.role === 'parent') {
      const userResult = await pool.query('SELECT full_name FROM users WHERE id = $1', [req.user.id]);
      if (userResult.rows.length === 0) {
        return res.status(403).json({ success: false, message: 'Parent user not found' });
      }

      parentId = await ensureParentProfile(req.user.id);
      parentName = userResult.rows[0].full_name;

      if (!teacher_id || !title || !meeting_date || !meeting_time) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
      }

      teacherId = parseInt(teacher_id, 10);
      let teacherResult = await pool.query(
        'SELECT u.full_name FROM users u WHERE u.id = $1 AND u.role = $2',
        [teacherId, 'teacher']
      );
      if (teacherResult.rows.length === 0) {
        teacherResult = await pool.query(
          `SELECT u.full_name FROM teachers t
           JOIN users u ON t.user_id = u.id
           WHERE t.id = $1 AND u.role = $2`,
          [teacherId, 'teacher']
        );
      }
      if (teacherResult.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Teacher not found' });
      }
      teacherName = teacherResult.rows[0].full_name;
    } else {
      if (!parent_id || !bodyTeacherName || !title || !meeting_date || !meeting_time) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
      }
      parentId = parent_id;
      teacherId = req.user?.id || null;
      teacherName = bodyTeacherName;
    }

    const result = await pool.query(
      `INSERT INTO meeting_requests (parent_id, parent_name, teacher_id, teacher_name, title, description, meeting_date, meeting_time, meeting_link, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending')
       RETURNING id, parent_id, parent_name, teacher_id, teacher_name, title, description, meeting_date, meeting_time, meeting_link, status, created_at`,
      [parentId, parentName, teacherId, teacherName, title, description || null, meeting_date, meeting_time, meeting_link || null]
    );

    res.json({ success: true, message: 'Meeting request created', meetingRequest: result.rows[0] });
  } catch (err) {
    console.error('createMeetingRequest error', err);
    res.status(500).json({ success: false, message: 'Failed to create meeting request', detail: err.message });
  }
};

const getTeacherMeetingRequests = async (req, res) => {
  try {
    await ensureMeetingRequestsTable();

    const teacherId = req.user.id;
    const result = await pool.query(
      `SELECT id, parent_id, parent_name, teacher_id, teacher_name, title, description, meeting_date, meeting_time, meeting_link, status, created_at
       FROM meeting_requests
       WHERE teacher_id = $1
       ORDER BY created_at DESC`,
      [teacherId]
    );

    res.json({ success: true, meetingRequests: result.rows });
  } catch (err) {
    console.error('getTeacherMeetingRequests error', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve teacher meeting requests', detail: err.message });
  }
};

// Get meeting requests for a parent
const getMeetingRequests = async (req, res) => {
  try {
    // Ensure table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS meeting_requests (
        id SERIAL PRIMARY KEY,
        parent_id INTEGER NOT NULL,
        teacher_id INTEGER,
        teacher_name VARCHAR(255),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        meeting_date DATE NOT NULL,
        meeting_time TIME NOT NULL,
        meeting_link VARCHAR(255),
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(parent_id) REFERENCES parents(id)
      )
    `);

    // Get parent_id from user
    const parentResult = await pool.query('SELECT id FROM parents WHERE user_id = $1', [req.user.id]);
    if (parentResult.rows.length === 0) {
      return res.json({ success: true, meetingRequests: [] });
    }

    const parentId = parentResult.rows[0].id;
    const result = await pool.query(
      `SELECT id, parent_id, teacher_name, title, description, meeting_date, meeting_time, meeting_link, status, created_at
       FROM meeting_requests
       WHERE parent_id = $1
       ORDER BY created_at DESC`,
      [parentId]
    );

    res.json({ success: true, meetingRequests: result.rows });
  } catch (err) {
    console.error('getMeetingRequests error', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve meeting requests', detail: err.message });
  }
};

// Update meeting request status (parent accepts/declines)
const updateMeetingRequestStatus = async (req, res) => {
  try {
    const { id, status } = req.body;
    
    if (!id || !['pending', 'accepted', 'declined', 'cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid request or status' });
    }

    // Verify parent owns this request
    const parentResult = await pool.query('SELECT id FROM parents WHERE user_id = $1', [req.user.id]);
    if (parentResult.rows.length === 0) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const parentId = parentResult.rows[0].id;
    const checkResult = await pool.query(
      'SELECT id FROM meeting_requests WHERE id = $1 AND parent_id = $2',
      [id, parentId]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Meeting request not found' });
    }

    const result = await pool.query(
      `UPDATE meeting_requests SET status = $1 WHERE id = $2
       RETURNING id, parent_id, teacher_name, title, description, meeting_date, meeting_time, meeting_link, status, created_at`,
      [status, id]
    );

    res.json({ success: true, message: `Meeting request ${status}`, meetingRequest: result.rows[0] });
  } catch (err) {
    console.error('updateMeetingRequestStatus error', err);
    res.status(500).json({ success: false, message: 'Failed to update meeting request', detail: err.message });
  }
};

module.exports = { getParents, createParent, getParentDashboard, createMeetingRequest, getMeetingRequests, getTeacherMeetingRequests, updateMeetingRequestStatus };
