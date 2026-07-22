const pool = require('../config/db');

const getStudentsColumns = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT column_name, data_type FROM information_schema.columns WHERE table_name='students' ORDER BY ordinal_position"
    );
    res.json({ success: true, columns: result.rows });
  } catch (err) {
    console.error('Debug columns error:', err);
    res.status(500).json({ success: false, message: 'Failed to read columns', detail: err.message });
  }
};

module.exports = { getStudentsColumns };
