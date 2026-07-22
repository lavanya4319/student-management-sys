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

    // link to children by roll_no or id
    if (Array.isArray(children)) {
      for (const c of children) {
        let studentId = null;
        if (typeof c === 'number') {
          const sr = await pool.query('SELECT id FROM students WHERE id=$1', [c]);
          if (sr.rows.length) studentId = sr.rows[0].id;
        } else if (typeof c === 'string') {
          // try roll_no first, fallback to roll_number if column missing or not found
          let sr = null;
          try {
            sr = await pool.query('SELECT id FROM students WHERE roll_no=$1', [c]);
          } catch (e) {
            // column may not exist, ignore and try roll_number
          }
          if (!sr || sr.rows.length === 0) {
            const sr2 = await pool.query('SELECT id FROM students WHERE roll_number=$1', [c]);
            if (sr2.rows.length) studentId = sr2.rows[0].id;
          } else {
            studentId = sr.rows[0].id;
          }
        }
        if (studentId) {
          await pool.query('INSERT INTO student_parent(student_id,parent_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [studentId, parentId]);
        }
      }
    }

    res.json({ success: true, message: 'Parent created', parentId, credentials: plainPassword ? { email, password: plainPassword } : null });
  } catch (err) {
    console.error('createParent error', err);
    res.status(500).json({ success: false, message: 'Server error', detail: err.message });
  }
};

module.exports = { getParents, createParent };
