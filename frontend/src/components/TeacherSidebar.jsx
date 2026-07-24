import { NavLink, useNavigate } from "react-router-dom";

function TeacherSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch (e) {
      // ignore
    }
    navigate('/');
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-symbol">T</div>
        <div>
          <div>Teacher hub</div>
          <div style={{ fontSize: 12, color: '#bcd9d2' }}>Classroom portal</div>
        </div>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">Main</div>
        <NavLink to="/teacher/dashboard" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon">🏠</span>Dashboard
        </NavLink>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">Teaching</div>
        <NavLink to="/teacher/attendance" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon">🗓️</span>Attendance
        </NavLink>
        <NavLink to="/teacher/assignments" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon">📝</span>Assignments
        </NavLink>
        <NavLink to="/teacher/students" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon">🎓</span>Students
        </NavLink>
        <NavLink to="/teacher/meetings" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon">📅</span>Meetings
        </NavLink>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">Communication</div>
        <NavLink to="/teacher/notifications" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon">🔔</span>Notifications
        </NavLink>
        <NavLink to="/teacher/profile" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon">👤</span>Profile
        </NavLink>
      </div>

      <div className="sidebar-bottom">
        <div className="help-card">
          <strong>Need help?</strong>
          <p>Contact admin or check docs.</p>
          <button className="logout" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </aside>
  );
}

export default TeacherSidebar;
