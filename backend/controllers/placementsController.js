const pool = require('../config/db');

const getPlacements = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, company_name, title, status, location, drive_date, description, roles, stipend, eligibility, contact, created_at
       FROM placements
       ORDER BY drive_date ASC, created_at DESC`
    );

    res.json({ success: true, placements: result.rows });
  } catch (err) {
    console.error('Get placements error:', err);
    res.status(500).json({ success: false, message: 'Failed to load placements', detail: err.message });
  }
};

const createPlacement = async (req, res) => {
  try {
    const {
      company_name,
      title,
      status = 'upcoming',
      location,
      drive_date,
      description,
      roles,
      stipend,
      eligibility,
      contact,
    } = req.body;

    if (!company_name || !title || !status || !location || !description) {
      return res.status(400).json({ success: false, message: 'Required fields are missing' });
    }

    const result = await pool.query(
      `INSERT INTO placements(company_name, title, status, location, drive_date, description, roles, stipend, eligibility, contact)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, company_name, title, status, location, drive_date, description, roles, stipend, eligibility, contact, created_at`,
      [company_name, title, status.toLowerCase(), location, drive_date || null, description, roles || null, stipend || null, eligibility || null, contact || null]
    );

    res.status(201).json({ success: true, placement: result.rows[0] });
  } catch (err) {
    console.error('Create placement error:', err);
    res.status(500).json({ success: false, message: 'Failed to create placement', detail: err.message });
  }
};

module.exports = {
  getPlacements,
  createPlacement,
};
