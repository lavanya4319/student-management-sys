import Header from "../components/Header";
import { NavLink, useNavigate } from "react-router-dom";
import { useStudentPortal } from "../context/StudentPortalContext";

function StudentLayout({ children }) {
  const navigate = useNavigate();
  const { student } = useStudentPortal();
  const initials = student?.name ? student.name.charAt(0).toUpperCase() : "S";
  const studentName = student?.name || "Student";
  return (
    <div className="role-shell student-shell">
      <Header />
      <div className="role-banner">
        <div className="page-shell">
          <div className="eyebrow">Student Portal</div>
          <h1>Student Home</h1>
          <p>Track attendance, marks, messages and learning progress here.</p>
        </div>
      </div>
      <div className="student-shell-main">
        <aside className="student-sidebar">
          <div className="student-profile-card">
            <div className="student-avatar">{initials}</div>
            <div>
              <div className="student-name">{studentName}</div>
              <div className="student-role">Student</div>
            </div>
          </div>

          <nav className="student-nav">
            <div className="student-nav-group">
              <div className="student-nav-heading">Main</div>
              <NavLink onClick={() => navigate('/student/dashboard')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/dashboard">Dashboard</NavLink>
              <NavLink onClick={() => navigate('/student/profile')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/profile">Profile</NavLink>
            </div>

            <div className="student-nav-group">
              <div className="student-nav-heading">Academic</div>
              <NavLink onClick={() => navigate('/student/attendance')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/attendance">View Attendance</NavLink>
              <NavLink onClick={() => navigate('/student/assignments')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/assignments">View Assignments</NavLink>
              <NavLink onClick={() => navigate('/student/results')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/results">View Results</NavLink>
            </div>

            <div className="student-nav-group">
              <div className="student-nav-heading">Library & Resources</div>
              <NavLink onClick={() => navigate('/student/library')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/library">Library Books</NavLink>
            </div>

            <div className="student-nav-group">
              <div className="student-nav-heading">Communication</div>
              <NavLink onClick={() => navigate('/student/notifications')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/notifications">Notifications</NavLink>
              <NavLink onClick={() => navigate('/student/leave')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/leave">Apply for Leave</NavLink>
              <NavLink onClick={() => navigate('/student/feedback')} className={({isActive}) => isActive ? 'student-nav-item active' : 'student-nav-item'} to="/student/feedback">Feedback</NavLink>
            </div>
          </nav>
        </aside>

        <main className="student-content">
          <div className="student-welcome-banner">
            <div>
              <div className="eyebrow">Student Homepage</div>
              <h1>Welcome back, Student</h1>
              <div className="student-breadcrumb">Home</div>
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export default StudentLayout;
