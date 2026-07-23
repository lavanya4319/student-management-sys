const pool = require('../config/db');

const getAssignmentsSummary = async (req, res) => {
  try {
    const totalRes = await pool.query('SELECT COUNT(*) FROM assignments');
    const total = Number(totalRes.rows[0].count || 0);

    const bySubjectRes = await pool.query(
      `SELECT COALESCE(s.name,'Unknown') AS subject, COUNT(a.*) AS cnt
       FROM assignments a
       LEFT JOIN subjects s ON a.subject_id = s.id
       GROUP BY COALESCE(s.name,'Unknown') ORDER BY cnt DESC`
    );
    const bySubject = {};
    bySubjectRes.rows.forEach((r) => { bySubject[r.subject] = Number(r.cnt); });

    const byClassRes = await pool.query(
      `SELECT COALESCE(a.class_name,'Unassigned') AS class_name, COALESCE(s.name,'Unknown') AS subject, COUNT(a.*) AS cnt
       FROM assignments a
       LEFT JOIN subjects s ON a.subject_id = s.id
       GROUP BY COALESCE(a.class_name,'Unassigned'), COALESCE(s.name,'Unknown')
       ORDER BY COALESCE(a.class_name,'Unassigned'), COALESCE(s.name,'Unknown')`
    );
    const byClass = {};
    byClassRes.rows.forEach((r) => {
      if (!byClass[r.class_name]) byClass[r.class_name] = {};
      byClass[r.class_name][r.subject] = Number(r.cnt);
    });

    res.json({ success: true, totalAssignments: total, bySubject, byClass });
  } catch (err) {
    console.error('Assignments summary error:', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

const getAssignments = async (req, res) => {
  try {
    const assignmentsRes = await pool.query(
      `SELECT a.id, a.title, a.description, COALESCE(a.class_name,'Unassigned') AS class_name,
              COALESCE(s.name,'Unknown') AS subject, a.due_date, a.created_at
       FROM assignments a
       LEFT JOIN subjects s ON a.subject_id = s.id
       ORDER BY a.created_at DESC`
    );
    res.json({ success: true, assignments: assignmentsRes.rows });
  } catch (err) {
    console.error('Get assignments error:', err);
    res.status(500).json({ success: false, message: 'Could not fetch assignments.' });
  }
};

const findOrCreateSubjectId = async (name) => {
  if (!name) return null;
  const existing = await pool.query('SELECT id FROM subjects WHERE name=$1', [name]);
  if (existing.rows.length) return existing.rows[0].id;
  const inserted = await pool.query('INSERT INTO subjects(name) VALUES($1) RETURNING id', [name]);
  return inserted.rows[0].id;
};

const createAssignment = async (req, res) => {
  try {
    const { title, description, class_name, subject, due_date } = req.body;
    if (!title || !description || !class_name || !subject || !due_date) {
      return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }

    const subjectId = await findOrCreateSubjectId(subject);
    const insertRes = await pool.query(
      `INSERT INTO assignments(title, description, class_name, subject_id, due_date)
       VALUES($1, $2, $3, $4, $5) RETURNING id`,
      [title, description, class_name, subjectId, due_date]
    );

    res.json({ success: true, assignmentId: insertRes.rows[0].id });
  } catch (err) {
    console.error('Create assignment error:', err);
    res.status(500).json({ success: false, message: 'Could not create assignment.' });
  }
};

const getAssignmentReview = async (req, res) => {
  try {
    const assignmentId = req.params.id;
    const assignmentRes = await pool.query(
      `SELECT a.id, a.title, a.description, COALESCE(a.class_name,'Unassigned') AS class_name,
              COALESCE(s.name,'Unknown') AS subject, a.due_date, a.created_at
       FROM assignments a
       LEFT JOIN subjects s ON a.subject_id = s.id
       WHERE a.id = $1`,
      [assignmentId]
    );

    if (!assignmentRes.rows.length) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    const submissionRes = await pool.query(
      `SELECT s.id, s.student_id, COALESCE(u.full_name, 'Unknown student') AS student_name,
              s.content, s.grade, s.feedback, s.created_at
       FROM submissions s
       LEFT JOIN users u ON u.id = s.student_id
       WHERE s.assignment_id = $1
       ORDER BY s.created_at DESC`,
      [assignmentId]
    );

    res.json({ success: true, assignment: assignmentRes.rows[0], submissions: submissionRes.rows });
  } catch (err) {
    console.error('Get assignment review error:', err);
    res.status(500).json({ success: false, message: 'Could not fetch assignment review.' });
  }
};

module.exports = {
  getAssignmentsSummary,
  getAssignments,
  createAssignment,
  getAssignmentReview,
};
