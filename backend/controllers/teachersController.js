const pool = require('../config/db');

const bcrypt = require('bcryptjs');

const createTeacher = async (req, res) => {
  const { full_name, email, phone, gender, qualification, address, aadhaar, subject, experience } = req.body;
  if (!full_name || !email) return res.status(400).json({ success: false, message: 'name and email required' });

  try {
    // ensure users table has optional columns
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(50)");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS gender VARCHAR(20)");

    // ensure teachers table has extra columns
    await pool.query("ALTER TABLE teachers ADD COLUMN IF NOT EXISTS qualification VARCHAR(255)");
    await pool.query("ALTER TABLE teachers ADD COLUMN IF NOT EXISTS address TEXT");
    await pool.query("ALTER TABLE teachers ADD COLUMN IF NOT EXISTS aadhaar VARCHAR(100)");
    await pool.query("ALTER TABLE teachers ADD COLUMN IF NOT EXISTS experience VARCHAR(100)");

    // upsert user
    let userId;
    const existing = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
    let plainPassword = null;
    if (existing.rows.length) {
      userId = existing.rows[0].id;
      await pool.query('UPDATE users SET full_name=$1, phone=$2, gender=$3 WHERE id=$4', [full_name, phone||null, gender||null, userId]);
    } else {
      plainPassword = Math.random().toString(36).slice(-8);
      const hashed = bcrypt.hashSync(plainPassword, 8);
      const ir = await pool.query('INSERT INTO users(full_name,email,password,role,phone,gender) VALUES($1,$2,$3,$4,$5,$6) RETURNING id', [full_name, email, hashed, 'teacher', phone||null, gender||null]);
      userId = ir.rows[0].id;
    }

    // insert teacher row
    const trow = await pool.query('SELECT id FROM teachers WHERE user_id=$1', [userId]);
    let teacherId;
    if (trow.rows.length) {
      teacherId = trow.rows[0].id;
      await pool.query('UPDATE teachers SET subject=$1, qualification=$2, address=$3, aadhaar=$4, experience=$5 WHERE user_id=$6', [subject||null, qualification||null, address||null, aadhaar||null, experience||null, userId]);
    } else {
      const tr = await pool.query('INSERT INTO teachers(user_id,subject,qualification,address,aadhaar,experience) VALUES($1,$2,$3,$4,$5,$6) RETURNING id', [userId, subject||null, qualification||null, address||null, aadhaar||null, experience||null]);
      teacherId = tr.rows[0].id;
    }

    res.json({ success: true, message: 'Teacher created/updated', teacherId, credentials: plainPassword ? { email, password: plainPassword } : null });
  } catch (err) {
    console.error('createTeacher error', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

const getTeachers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.id, t.subject, u.full_name, u.email, u.phone, u.role, u.id AS user_id, u.full_name as name, u.email as user_email, u.phone as user_phone, u.role as user_role
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
      ORDER BY t.id
    `);
    res.json({ success: true, teachers: result.rows });
  } catch (err) {
    console.error('Get teachers error:', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

// summary: total, gender breakdown (if available), counts per subject
const getTeachersSummary = async (req, res) => {
  try {
    const rows = await pool.query(`
      SELECT t.id, t.subject, u.full_name, u.email, u.phone, u.role, u.gender
      FROM teachers t
      LEFT JOIN users u ON t.user_id = u.id
    `);

    const teachers = rows.rows || [];
    const total = teachers.length;

    // gender counts (if gender column exists; otherwise count unknown)
    let male = 0, female = 0, unknown = 0;
    teachers.forEach((t) => {
      const g = (t.gender || '').toString().toLowerCase();
      if (g === 'male' || g === 'm') male++;
      else if (g === 'female' || g === 'f') female++;
      else unknown++;
    });

    // counts per subject (use subject as department)
    const bySubject = {};
    teachers.forEach((t) => {
      const subj = t.subject || 'Unknown';
      bySubject[subj] = (bySubject[subj] || 0) + 1;
    });

    res.json({ success: true, total, gender: { male, female, unknown }, bySubject });
  } catch (err) {
    console.error('Get teachers summary error:', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

const getTeacherDashboard = async (req, res) => {
  try {
    const userRes = await pool.query('SELECT id, full_name, email, phone, role FROM users WHERE id = $1', [req.user.id]);
    if (userRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Teacher user not found' });
    }

    const user = userRes.rows[0];
    let profileIncomplete = false;
    let teacherId;
    let teacherProfile = {
      name: user.full_name || 'Your Teacher',
      role: 'Teacher',
      email: user.email || '',
      phone: user.phone || '',
      subject: '',
      qualification: '',
      address: '',
      experience: '',
    };

    const teacherRes = await pool.query(
      `SELECT t.id, t.subject, t.qualification, t.address, t.aadhaar, t.experience, u.full_name, u.email, u.phone
       FROM teachers t
       JOIN users u ON t.user_id = u.id
       WHERE t.user_id = $1`,
      [req.user.id]
    );

    if (teacherRes.rows.length === 0) {
      profileIncomplete = true;
      const insertRes = await pool.query('INSERT INTO teachers(user_id) VALUES($1) RETURNING id', [req.user.id]);
      teacherId = insertRes.rows[0].id;
    } else {
      teacherId = teacherRes.rows[0].id;
      const row = teacherRes.rows[0];
      teacherProfile = {
        name: row.full_name || user.full_name || 'Your Teacher',
        role: 'Teacher',
        email: row.email || user.email || '',
        phone: row.phone || user.phone || '',
        subject: row.subject || '',
        qualification: row.qualification || '',
        address: row.address || '',
        experience: row.experience || '',
      };
    }

    const [assignmentTotalsRes, classCountRes, studentCountRes, attendanceRes, recentAssignmentsRes, meetingTotalsRes] = await Promise.all([
      pool.query(
        `SELECT
           COUNT(*)::int AS total_assignments,
           COUNT(*) FILTER (WHERE due_date >= CURRENT_DATE) AS due_assignments
         FROM assignments
         WHERE teacher_id = $1`,
        [teacherId]
      ),
      pool.query(
        `SELECT COUNT(DISTINCT COALESCE(class_name, 'Unassigned'))::int AS total_classes
         FROM assignments
         WHERE teacher_id = $1`,
        [teacherId]
      ),
      pool.query(
        `SELECT COUNT(DISTINCT s.student_id)::int AS total_students
         FROM submissions s
         INNER JOIN assignments a ON s.assignment_id = a.id
         WHERE a.teacher_id = $1`,
        [teacherId]
      ),
      pool.query(
        `SELECT
           COUNT(*)::int AS total_records,
           COUNT(*) FILTER (WHERE status = 'present')::int AS present_records
         FROM attendance
         WHERE teacher_id = $1`,
        [teacherId]
      ),
      pool.query(
        `SELECT id, title, COALESCE(class_name, 'Unassigned') AS class_name, due_date
         FROM assignments
         WHERE teacher_id = $1
         ORDER BY due_date NULLS LAST, created_at DESC
         LIMIT 4`,
        [teacherId]
      ),
      pool.query(
        `SELECT
           COUNT(*)::int AS total,
           COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
           COUNT(*) FILTER (WHERE status = 'accepted')::int AS approved
         FROM meeting_requests
         WHERE teacher_id = $1`,
        [req.user.id]
      ),
    ]);

    const totalAssignments = assignmentTotalsRes.rows[0]?.total_assignments || 0;
    const dueAssignments = assignmentTotalsRes.rows[0]?.due_assignments || 0;
    const totalClasses = classCountRes.rows[0]?.total_classes || 0;
    const totalStudents = studentCountRes.rows[0]?.total_students || 0;
    const attendanceRate = attendanceRes.rows[0]?.total_records
      ? Math.round((attendanceRes.rows[0].present_records / attendanceRes.rows[0].total_records) * 100)
      : 0;

    res.json({
      success: true,
      profileIncomplete,
      teacherProfile,
      totalClasses,
      totalAssignments,
      dueAssignments,
      totalStudents,
      attendanceRate,
      recentAssignments: recentAssignmentsRes.rows,
      meetingRequests: {
        total: meetingTotalsRes.rows[0]?.total || 0,
        pending: meetingTotalsRes.rows[0]?.pending || 0,
        approved: meetingTotalsRes.rows[0]?.approved || 0,
      },
    });
  } catch (err) {
    console.error('Get teacher dashboard error:', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

module.exports = { getTeachers, getTeachersSummary, createTeacher, getTeacherDashboard };
