import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

// Authentication Pages
import Login from "./pages/Auth/Login";

// Admin Pages
import Dashboard from "./pages/Admin/Dashboard";
import Students from "./pages/Admin/Students";
import Teachers from "./pages/Admin/Teahers";
import TeachersAdd from "./pages/Admin/TeachersAdd";
import StudentsAdd from "./pages/Admin/StudentsAdd";
import StudentsEdit from "./pages/Admin/StudentsEdit";
import Parents from "./pages/Admin/Parents";
import Attendance from "./pages/Admin/Attendance";
import Assignments from "./pages/Admin/Assignments";
import Notifications from "./pages/Admin/Notifications";
import Placements from "./pages/Admin/Placements";
import NotFound from "./pages/NotFound";

// Role Dashboards
import TeacherDashboard from "./pages/Teacher/Dashboard";
import TeacherAssignments from "./pages/Teacher/Assignments";
import TeachersAddStudent from "./pages/Teacher/TeachersAddStudent";
import TeacherSendMeetingRequest from "./pages/Teacher/SendMeetingRequest";
import AttendanceHistory from "./pages/Teacher/AttendanceHistory";
import StudentDashboard from "./pages/Student/Dashboard";
import StudentAssignments from "./pages/Student/Assignments";
import StudentProfile from "./pages/Student/Profile";
import StudentAttendance from "./pages/Student/Attendance";
import StudentResults from "./pages/Student/Results";
import StudentLibrary from "./pages/Student/Library";
import StudentNotifications from "./pages/Student/Notifications";
import StudentLeave from "./pages/Student/Leave";
import StudentFeedback from "./pages/Student/Feedback";
import StudentPayment from "./pages/Student/Payment";
import ParentDashboard from "./pages/Parent/Dashboard";
import ParentMeetingRequests from "./pages/Parent/MeetingRequests";
import ParentStudents from "./pages/Parent/Students";
import ParentNotifications from "./pages/Parent/Notifications";
import HomeRedirect from "./components/HomeRedirect";
import ProtectedRoute from "./components/ProtectedRoute";
import { StudentPortalProvider } from "./context/StudentPortalContext";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Authentication */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<HomeRedirect />} />

        {/* Admin */}
        <Route path="/admin/dashboard" element={<ProtectedRoute roles={["admin"]}><Dashboard /></ProtectedRoute>} />
        <Route path="/admin/students" element={<ProtectedRoute roles={["admin"]}><Students /></ProtectedRoute>} />
        <Route path="/admin/students/add" element={<ProtectedRoute roles={["admin"]}><StudentsAdd /></ProtectedRoute>} />
        <Route path="/admin/students/edit/:id" element={<ProtectedRoute roles={["admin"]}><StudentsEdit /></ProtectedRoute>} />
        <Route path="/admin/teachers" element={<ProtectedRoute roles={["admin"]}><Teachers /></ProtectedRoute>} />
        <Route path="/admin/teachers/add" element={<ProtectedRoute roles={["admin"]}><TeachersAdd /></ProtectedRoute>} />

        <Route path="/admin/parents" element={<ProtectedRoute roles={["admin"]}><Parents /></ProtectedRoute>} />
        <Route path="/admin/attendance" element={<ProtectedRoute roles={["admin"]}><Attendance /></ProtectedRoute>} />
        <Route path="/admin/assignments" element={<ProtectedRoute roles={["admin"]}><Assignments /></ProtectedRoute>} />
        <Route path="/admin/notifications" element={<ProtectedRoute roles={["admin"]}><Notifications /></ProtectedRoute>} />
        <Route path="/admin/placements" element={<ProtectedRoute roles={["admin"]}><Placements /></ProtectedRoute>} />

        {/* Role Dashboards */}
        <Route path="/teacher/dashboard" element={<ProtectedRoute roles={["teacher"]}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/attendance" element={<ProtectedRoute roles={["teacher"]}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/attendance/history" element={<ProtectedRoute roles={["teacher"]}><AttendanceHistory /></ProtectedRoute>} />
        <Route path="/teacher/students" element={<ProtectedRoute roles={["teacher"]}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/meetings" element={<ProtectedRoute roles={["teacher"]}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/notifications" element={<ProtectedRoute roles={["teacher"]}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/profile" element={<ProtectedRoute roles={["teacher"]}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/assignments" element={<ProtectedRoute roles={["teacher"]}><TeacherAssignments /></ProtectedRoute>} />
        <Route path="/teacher/add-student" element={<ProtectedRoute roles={["teacher"]}><TeachersAddStudent /></ProtectedRoute>} />
        <Route path="/teacher/send-meeting-request" element={<ProtectedRoute roles={["teacher"]}><TeacherSendMeetingRequest /></ProtectedRoute>} />
        <Route element={<StudentPortalProvider><Outlet /></StudentPortalProvider>}>
          <Route path="/student/dashboard" element={<ProtectedRoute roles={["student"]}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/assignments" element={<ProtectedRoute roles={["student"]}><StudentAssignments /></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute roles={["student"]}><StudentProfile /></ProtectedRoute>} />
          <Route path="/student/attendance" element={<ProtectedRoute roles={["student"]}><StudentAttendance /></ProtectedRoute>} />
          <Route path="/student/results" element={<ProtectedRoute roles={["student"]}><StudentResults /></ProtectedRoute>} />
          <Route path="/student/library" element={<ProtectedRoute roles={["student"]}><StudentLibrary /></ProtectedRoute>} />
          <Route path="/student/notifications" element={<ProtectedRoute roles={["student"]}><StudentNotifications /></ProtectedRoute>} />
          <Route path="/student/leave" element={<ProtectedRoute roles={["student"]}><StudentLeave /></ProtectedRoute>} />
          <Route path="/student/feedback" element={<ProtectedRoute roles={["student"]}><StudentFeedback /></ProtectedRoute>} />
          <Route path="/student/pay/:id" element={<ProtectedRoute roles={["student"]}><StudentPayment /></ProtectedRoute>} />
        </Route>
        <Route path="/parent/dashboard" element={<ProtectedRoute roles={["parent"]}><ParentDashboard /></ProtectedRoute>} />
        <Route path="/parent/students" element={<ProtectedRoute roles={["parent"]}><ParentStudents /></ProtectedRoute>} />
        <Route path="/parent/meeting-requests" element={<ProtectedRoute roles={["parent"]}><ParentMeetingRequests /></ProtectedRoute>} />
        <Route path="/parent/notifications" element={<ProtectedRoute roles={["parent"]}><ParentNotifications /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;