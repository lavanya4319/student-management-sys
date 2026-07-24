import { NavLink, useNavigate } from "react-router-dom";

function StudentSidebar({ student }) {
  const navigate = useNavigate();
  const initials = student?.name ? student.name.charAt(0).toUpperCase() : "S";
  const studentName = student?.name || "Student";

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    } catch (e) {
      // ignore
    }
    navigate("/");
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-symbol">{initials}</div>
        <div>
          <strong>{studentName}</strong>
          <small>Student portal</small>
        </div>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">Main</div>
        <NavLink to="/student/dashboard" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
          <span className="nav-icon">🏠</span>Dashboard
        </NavLink>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">Academic</div>
        <NavLink to="/student/attendance" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
          <span className="nav-icon">🗓️</span>Attendance
        </NavLink>
        <NavLink to="/student/assignments" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
          <span className="nav-icon">📝</span>Assignments
        </NavLink>
        <NavLink to="/student/results" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
          <span className="nav-icon">📊</span>Results
        </NavLink>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">Support</div>
        <NavLink to="/student/profile" className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
          <span className="nav-icon">👤</span>Profile
        </NavLink>
      </div>

      <div className="sidebar-bottom">
        <div className="help-card">
          <strong>Need help?</strong>
          <p>Ask a teacher or contact support for assistance.</p>
          <button className="logout" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </aside>
  );
}

export default StudentSidebar;
