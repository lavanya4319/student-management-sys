const express = require('express');
const router = express.Router();
const { getAttendanceSummary, getAttendanceHistory } = require('../controllers/attendanceController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// only admin/teacher can view attendance summary
router.get('/summary', authenticate, authorize(['admin','teacher']), getAttendanceSummary);
router.get('/history', authenticate, authorize(['admin','teacher']), getAttendanceHistory);

module.exports = router;
