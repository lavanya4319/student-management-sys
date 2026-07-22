const pool = require('../config/db');

const getAssignmentsSummary = async (req, res) => {
  try {
    const totalRes = await pool.query('SELECT COUNT(*) FROM assignments');
    const total = Number(totalRes.rows[0].count || 0);

    // breakdown by subject
    const bySubjectRes = await pool.query(
      `SELECT COALESCE(s.name,'Unknown') AS subject, COUNT(a.*) AS cnt
       FROM assignments a
       LEFT JOIN subjects s ON a.subject_id = s.id
       GROUP BY COALESCE(s.name,'Unknown') ORDER BY cnt DESC`
    );
    const bySubject = {};
    bySubjectRes.rows.forEach((r) => { bySubject[r.subject] = Number(r.cnt); });

    res.json({ success: true, totalAssignments: total, bySubject });
  } catch (err) {
    console.error('Assignments summary error:', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

module.exports = { getAssignmentsSummary };
