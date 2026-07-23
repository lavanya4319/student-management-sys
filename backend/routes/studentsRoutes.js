const express = require("express");
const router = express.Router();
const { getStudents, createStudent, getStudentById, updateStudent, deleteStudent } = require("../controllers/studentsController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

// Anyone authenticated can view students; creating or updating requires admin or teacher privileges
router.get("/", authenticate, getStudents);
router.post("/", authenticate, authorize(["admin", "teacher"]), createStudent);

router.get("/:id", authenticate, getStudentById);
router.put("/:id", authenticate, authorize('admin'), updateStudent);
router.delete("/:id", authenticate, authorize('admin'), deleteStudent);

module.exports = router;
