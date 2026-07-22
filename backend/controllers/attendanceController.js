const pool = require('../config/db');

// returns summary for today's attendance: students present/absent, staff present/absent, by subject
const getAttendanceSummary = async (req, res) => {
  try {
    // today's date (no time) in ISO
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const dateOnly = `${yyyy}-${mm}-${dd}`;

    // count students total
    const totalStudentsRes = await pool.query('SELECT COUNT(*) FROM students');
    const totalStudents = Number(totalStudentsRes.rows[0].count || 0);

    // students present today
    const presentStudentsRes = await pool.query(
      `SELECT COUNT(DISTINCT student_id) AS cnt FROM attendance WHERE date = $1 AND status = 'present' AND student_id IS NOT NULL`,
      [dateOnly]
    );
    const studentsPresent = Number(presentStudentsRes.rows[0].cnt || 0);
    const studentsAbsent = Math.max(0, totalStudents - studentsPresent);

    // teachers total
    const totalTeachersRes = await pool.query('SELECT COUNT(*) FROM teachers');
    const totalTeachers = Number(totalTeachersRes.rows[0].count || 0);

    // teachers who marked attendance today (considered present)
    const presentTeachersRes = await pool.query(
      `SELECT COUNT(DISTINCT teacher_id) AS cnt FROM attendance WHERE date = $1 AND teacher_id IS NOT NULL`,
      [dateOnly]
    );
    const teachersPresent = Number(presentTeachersRes.rows[0].cnt || 0);
    const teachersAbsent = Math.max(0, totalTeachers - teachersPresent);

    // attendance by subject (join students->marks->subjects is not direct; approximate by counting attendance rows grouped by student's department)
    const byDepartmentRes = await pool.query(
      `SELECT COALESCE(s.department,'Unknown') AS department, COUNT(a.*) AS present_count
       FROM attendance a
       LEFT JOIN students s ON a.student_id = s.id
       WHERE a.date = $1 AND a.status = 'present'
       GROUP BY COALESCE(s.department,'Unknown') ORDER BY present_count DESC`,
      [dateOnly]
    );

    const byDepartment = {};
    byDepartmentRes.rows.forEach((r) => { byDepartment[r.department] = Number(r.present_count); });

    res.json({ success: true, date: dateOnly, totalStudents, studentsPresent, studentsAbsent, totalTeachers, teachersPresent, teachersAbsent, byDepartment });
  } catch (err) {
    console.error('Attendance summary error:', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

module.exports = { getAttendanceSummary };
