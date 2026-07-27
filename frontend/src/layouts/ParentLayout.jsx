import RoleLayout from "./RoleLayout";
import { NavLink, useNavigate } from "react-router-dom";

function ParentLayout({ children }) {
  const navigate = useNavigate();

  const menu = [
    { label: "Dashboard", icon: "🏠", path: "/parent/dashboard" },
    { label: "Students", icon: "🎒", path: "/parent/students" },
    { label: "Meeting Requests", icon: "📅", path: "/parent/meeting-requests" },
  ];

  const handleLogout = () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch (e) {
      // ignore
    }
    navigate('/');
  };

  const sidebar = (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-symbol">P</div>
        <div>
          <div>Parent hub</div>
          <div style={{ fontSize: 12, color: '#bcd9d2' }}>Family portal</div>
        </div>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">Main</div>
        <NavLink to="/parent/dashboard" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon">🏠</span>Dashboard
        </NavLink>
      </div>

      <div className="sidebar-group">
        <div className="sidebar-heading">Family</div>
        <NavLink to="/parent/students" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon">🎒</span>Students
        </NavLink>
        <NavLink to="/parent/meeting-requests" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon">📅</span>Meeting Requests
        </NavLink>
        <NavLink to="/parent/notifications" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon">🔔</span>Notifications
        </NavLink>
      </div>

      <div className="sidebar-bottom">
        <div className="help-card">
          <strong>Need help?</strong>
          <p>Contact admin or check school support.</p>
          <button className="logout" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </aside>
  );

  return (
    <RoleLayout
      role="Parent"
      title="Family dashboard"
      description="Monitor your child’s attendance, meetings and notifications from one place."
      sidebar={sidebar}
    >
      {children}
    </RoleLayout>
  );
}

export default ParentLayout;
