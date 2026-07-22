const express = require('express');
const router = express.Router();
const { getAttendanceSummary } = require('../controllers/attendanceController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// only admin/teacher can view attendance summary
router.get('/summary', authenticate, authorize(['admin','teacher']), getAttendanceSummary);

module.exports = router;
