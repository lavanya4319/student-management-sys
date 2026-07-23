const express = require("express");
const router = express.Router();
const { getStudents, createStudent, getStudentById, updateStudent, deleteStudent } = require("../controllers/studentsController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

// Students can only view their own account; admins/teachers can manage broader student records
router.get("/", authenticate, getStudents);
router.post("/", authenticate, authorize(["admin", "teacher"]), createStudent);

router.get("/:id", authenticate, getStudentById);
router.put("/:id", authenticate, authorize(['admin', 'teacher']), updateStudent);
router.delete("/:id", authenticate, authorize('admin'), deleteStudent);

module.exports = router;
