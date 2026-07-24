const express = require('express');
const router = express.Router();
const { getTeachers, getTeachersSummary, createTeacher, getTeacherDashboard } = require('../controllers/teachersController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// list teachers (authenticated)
router.get('/', authenticate, getTeachers);
// summary metrics (authenticated)
router.get('/summary', authenticate, getTeachersSummary);
// dashboard for current teacher
router.get('/dashboard', authenticate, authorize(['teacher']), getTeacherDashboard);
// create teacher (admin)
router.post('/', authenticate, authorize('admin'), createTeacher);

module.exports = router;
