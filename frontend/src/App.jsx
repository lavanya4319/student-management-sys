import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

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
import StudentDashboard from "./pages/Student/Dashboard";
import ParentDashboard from "./pages/Parent/Dashboard";
import HomeRedirect from "./components/HomeRedirect";
import ProtectedRoute from "./components/ProtectedRoute";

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
        <Route path="/student/dashboard" element={<ProtectedRoute roles={["student"]}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/parent/dashboard" element={<ProtectedRoute roles={["parent"]}><ParentDashboard /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;