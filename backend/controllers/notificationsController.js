const pool = require("../config/db");

const getNotifications = async (req, res) => {
  try {
    const { id, role } = req.user;
    const commonQuery = `
      SELECT id, title, message, target_role, target_user, sender_role, sender_user, created_at
      FROM notifications
      WHERE target_role = $1 OR target_role = 'all' OR target_user = $2
      ORDER BY created_at DESC
    `;

    const adminQuery = `
      SELECT id, title, message, target_role, target_user, sender_role, sender_user, created_at
      FROM notifications
      ORDER BY created_at DESC
    `;

    const query = role === 'admin' ? adminQuery : commonQuery;
    const values = role === 'admin' ? [] : [role, id];
    const result = await pool.query(query, values);

    res.json({ success: true, notifications: result.rows });
  } catch (err) {
    console.error('Get notifications error:', err);
    res.status(500).json({ success: false, message: 'Failed to load notifications', detail: err.message });
  }
};

const createNotification = async (req, res) => {
  try {
    const { title, message, target_role, target_user } = req.body;
    const sender_role = req.user.role;
    const sender_user = req.user.id;

    if (!title || !message || (!target_role && !target_user)) {
      return res.status(400).json({ success: false, message: 'title, message and target_role/target_user are required' });
    }

    const allowedRoles = ['student', 'teacher', 'parent', 'admin', 'all'];
    if (target_role && !allowedRoles.includes(target_role)) {
      return res.status(400).json({ success: false, message: 'Invalid target_role' });
    }

    if (sender_role !== 'admin' && target_role !== 'admin' && !target_user) {
      return res.status(403).json({ success: false, message: 'Only admin can broadcast to roles. Other users may only send notifications to admin.' });
    }

    const insertQuery = `
      INSERT INTO notifications(title, message, target_role, target_user, sender_role, sender_user)
      VALUES($1, $2, $3, $4, $5, $6)
      RETURNING id, title, message, target_role, target_user, sender_role, sender_user, created_at
    `;
    const values = [title, message, target_role || null, target_user || null, sender_role, sender_user];

    const result = await pool.query(insertQuery, values);

    res.status(201).json({ success: true, notification: result.rows[0] });
  } catch (err) {
    console.error('Create notification error:', err);
    res.status(500).json({ success: false, message: 'Failed to create notification', detail: err.message });
  }
};

module.exports = {
  getNotifications,
  createNotification,
};
