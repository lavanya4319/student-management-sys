const pool = require("../config/db");

const getStudentPortal = async (req, res) => {
  try {
    const userId = req.user.id;
    const userEmail = req.user.email || null;

    const studentResult = await pool.query(
      `SELECT s.*, u.full_name AS user_full_name, u.email AS user_email
       FROM students s
       LEFT JOIN users u ON s.user_id = u.id
       WHERE s.user_id = $1 OR (s.email IS NOT NULL AND LOWER(s.email) = LOWER($2))`,
      [userId, userEmail]
    );

    if (studentResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Student record not found. Please check that your account has an associated student profile." });
    }

    const student = studentResult.rows[0];
    const studentId = student.id;

    const marksResult = await pool.query(
      `SELECT m.id, m.score, m.max_score, m.term, s.name AS subject_name, m.created_at
       FROM marks m
       LEFT JOIN subjects s ON m.subject_id = s.id
       WHERE m.student_id = $1
       ORDER BY m.created_at DESC`,
      [studentId]
    );

    const attendanceResult = await pool.query(
      `SELECT a.id, a.date, a.status, u.full_name AS teacher_name
       FROM attendance a
       LEFT JOIN teachers t ON a.teacher_id = t.id
       LEFT JOIN users u ON t.user_id = u.id
       WHERE a.student_id = $1
       ORDER BY a.date DESC
       LIMIT 10`,
      [studentId]
    );

    const notificationsResult = await pool.query(
      `SELECT id, title, message, created_at
       FROM notifications
       WHERE target_role = 'student' OR target_role = 'all' OR target_user = $1
       ORDER BY created_at DESC
       LIMIT 10`,
      [userId]
    );

    const feesResult = await pool.query(
      `SELECT id, amount, status, description, due_date, paid_date, created_at
       FROM fees
       WHERE student_id = $1
       ORDER BY created_at DESC`,
      [studentId]
    );

    const resultsResult = await pool.query(
      `SELECT id, exam_name, subject_name, marks, max_marks, percentage, grade, created_at
       FROM results
       WHERE student_id = $1
       ORDER BY created_at DESC`,
      [studentId]
    );

    const progress = marksResult.rows.length
      ? Math.round(
          marksResult.rows.reduce((sum, mark) => sum + (Number(mark.score) / Number(mark.max_score || 1)) * 100, 0) /
            marksResult.rows.length
        )
      : 0;

    const rewards = [];
    if (progress >= 90) {
      rewards.push({
        title: 'Honor Roll',
        description: 'Excellent performance — you are one of the top achievers this term.',
      });
    } else if (progress >= 75) {
      rewards.push({
        title: 'Merit Badge',
        description: 'Great progress. Keep up the strong academic performance.',
      });
    } else if (progress > 0) {
      rewards.push({
        title: 'Improvement Goal',
        description: 'You are on the right track. Keep working to improve your scores.',
      });
    } else {
      rewards.push({
        title: 'Welcome Reward',
        description: 'Attend classes and submit assignments to start earning rewards.',
      });
    }

    res.json({
      success: true,
      student: {
        id: student.id,
        name: student.user_full_name,
        email: student.user_email,
        roll_number: student.roll_number || student.roll_no || null,
        section: student.section,
        department: student.department,
        year: student.year,
        phone: student.phone,
      },
      marks: marksResult.rows,
      attendance: attendanceResult.rows,
      notifications: notificationsResult.rows,
      fees: feesResult.rows,
      results: resultsResult.rows,
      rewards,
      progress,
    });
  } catch (err) {
    console.error('Student portal error:', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

const searchStudentByRoll = async (req, res) => {
  try {
    const rollNumber = String(req.query.roll_number || req.query.roll || "").trim();
    if (!rollNumber) {
      return res.status(400).json({ success: false, message: 'roll_number query is required' });
    }

    const result = await pool.query(
      `SELECT s.*, u.full_name AS user_full_name, u.email AS user_email
       FROM students s
       LEFT JOIN users u ON s.user_id = u.id
       WHERE s.roll_number = $1 OR s.roll_no = $1 OR s.roll_number ILIKE $1 OR s.roll_no ILIKE $1`,
      [rollNumber]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const student = result.rows[0];

    if (req.user.role === 'parent') {
      const parentCheck = await pool.query(
        `SELECT 1 FROM student_parent sp
         JOIN parents p ON sp.parent_id = p.id
         WHERE p.user_id = $1 AND sp.student_id = $2`,
        [req.user.id, student.id]
      );
      if (parentCheck.rows.length === 0) {
        return res.status(403).json({ success: false, message: 'You can only search your own children' });
      }
    }

    const marksResult = await pool.query(
      `SELECT m.id, m.score, m.max_score, m.term, s.name AS subject_name, m.created_at
       FROM marks m
       LEFT JOIN subjects s ON m.subject_id = s.id
       WHERE m.student_id = $1
       ORDER BY m.created_at DESC`,
      [student.id]
    );

    const attendanceResult = await pool.query(
      `SELECT a.id, a.date, a.status, u.full_name AS teacher_name
       FROM attendance a
       LEFT JOIN teachers t ON a.teacher_id = t.id
       LEFT JOIN users u ON t.user_id = u.id
       WHERE a.student_id = $1
       ORDER BY a.date DESC
       LIMIT 20`,
      [student.id]
    );

    res.json({
      success: true,
      student: {
        id: student.id,
        name: student.user_full_name,
        email: student.user_email,
        roll_number: student.roll_number || student.roll_no || null,
        section: student.section,
        department: student.department,
        year: student.year,
        phone: student.phone,
      },
      marks: marksResult.rows,
      attendance: attendanceResult.rows,
    });
  } catch (err) {
    console.error('Search student error:', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

const payStudentFee = async (req, res) => {
  try {
    const feeId = Number(req.params.id);
    if (!feeId) {
      return res.status(400).json({ success: false, message: 'Valid fee id is required' });
    }

    const studentRes = await pool.query(
      `SELECT id FROM students WHERE user_id = $1`,
      [req.user.id]
    );

    if (studentRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }

    const studentId = studentRes.rows[0].id;
    const feeRes = await pool.query(
      `SELECT id, student_id, status FROM fees WHERE id = $1`,
      [feeId]
    );

    if (feeRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Fee record not found' });
    }

    const fee = feeRes.rows[0];
    if (fee.student_id !== studentId) {
      return res.status(403).json({ success: false, message: 'You are not authorized to pay this fee' });
    }

    if (fee.status === 'paid') {
      return res.status(400).json({ success: false, message: 'This fee is already paid' });
    }

    const updateRes = await pool.query(
      `UPDATE fees
       SET status = 'paid', paid_date = NOW()
       WHERE id = $1
       RETURNING id, amount, status, description, due_date, paid_date, created_at`,
      [feeId]
    );

    res.json({ success: true, fee: updateRes.rows[0] });
  } catch (err) {
    console.error('Pay fee error:', err);
    res.status(500).json({ success: false, message: 'Unable to process fee payment', detail: err.message });
  }
};

const postAttendance = async (req, res) => {
  try {
    const { roll_number, date, status } = req.body;
    if (!roll_number || !date || !status) {
      return res.status(400).json({ success: false, message: 'roll_number, date and status are required' });
    }

    const studentRes = await pool.query(
      `SELECT id FROM students WHERE roll_number = $1 OR roll_no = $1`,
      [roll_number]
    );
    if (studentRes.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const studentId = studentRes.rows[0].id;
    let teacherId = null;

    if (req.user.role === 'teacher') {
      const teacherRes = await pool.query('SELECT id FROM teachers WHERE user_id = $1', [req.user.id]);
      if (teacherRes.rows.length > 0) teacherId = teacherRes.rows[0].id;
    }

    const insertRes = await pool.query(
      'INSERT INTO attendance(student_id, date, status, teacher_id) VALUES($1, $2, $3, $4) RETURNING *',
      [studentId, date, status, teacherId]
    );

    // include matched student info in response to help client-side confirm which student record was used
    const inserted = insertRes.rows[0];
    const studentRow = await pool.query('SELECT id, roll_number, roll_no, section, department FROM students WHERE id = $1', [studentId]);
    const studentInfo = studentRow.rows[0] || null;

    console.log('Attendance posted', { insertedId: inserted.id, studentId, roll_number: studentInfo?.roll_number || studentInfo?.roll_no });

    res.json({ success: true, attendance: inserted, student: studentInfo });
  } catch (err) {
    console.error('Post attendance error:', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

module.exports = {
  getStudentPortal,
  searchStudentByRoll,
  payStudentFee,
  postAttendance,
};
