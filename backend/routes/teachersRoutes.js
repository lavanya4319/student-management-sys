const express = require('express');
const router = express.Router();
const { getTeachers, getTeachersSummary, createTeacher } = require('../controllers/teachersController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// list teachers (authenticated)
router.get('/', authenticate, getTeachers);
// summary metrics (authenticated)
router.get('/summary', authenticate, getTeachersSummary);
// create teacher (admin)
router.post('/', authenticate, authorize('admin'), createTeacher);

module.exports = router;
