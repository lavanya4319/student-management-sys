const express = require('express');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const {
  getStudentPortal,
  searchStudentByRoll,
  payStudentFee,
  postAttendance,
} = require('../controllers/portalController');

const router = express.Router();

router.get('/student', authenticate, authorize('student'), getStudentPortal);
router.get('/search-student', authenticate, authorize(['admin','teacher','parent']), searchStudentByRoll);
router.post('/student/fees/:id/pay', authenticate, authorize('student'), payStudentFee);
router.post('/attendance', authenticate, authorize(['admin','teacher']), postAttendance);

module.exports = router;
